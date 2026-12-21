import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import Module from "node:module";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

// Load the real home page while replacing only the Kinde auth dependencies.
function loadHomePage({ authenticated }) {
  const filename = fileURLToPath(new URL("./page.tsx", import.meta.url));
  const compiled = ts.transpileModule(readFileSync(filename, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
  }).outputText;
  const redirects = [];
  const overrides = {
    "@kinde-oss/kinde-auth-nextjs/server": {
      getKindeServerSession: () => ({ isAuthenticated: async () => authenticated }),
    },
    "@kinde-oss/kinde-auth-nextjs/components": {
      LoginLink: ({ children, className }) => createElement("a", { className }, children),
      RegisterLink: ({ children, className }) => createElement("a", { className }, children),
    },
    "next/navigation": {
      redirect: (url) => {
        redirects.push(url);
        throw new Error(`redirect:${url}`);
      },
    },
  };
  const mod = new Module(filename);
  mod.filename = filename;
  mod.paths = Module._nodeModulePaths(filename.substring(0, filename.lastIndexOf("/")));
  const originalRequire = mod.require.bind(mod);
  mod.require = (id) => (Object.hasOwn(overrides, id) ? overrides[id] : originalRequire(id));
  mod._compile(compiled, filename);
  return { Home: mod.exports.default, redirects };
}

test("home page shows the app version to signed-out visitors", async () => {
  const { Home, redirects } = loadHomePage({ authenticated: false });

  const html = renderToStaticMarkup(await Home());

  assert.deepEqual(redirects, []);
  assert.match(html, /Version 1\.0/);
});

test("signed-in users are still redirected to the dashboard", async () => {
  const { Home, redirects } = loadHomePage({ authenticated: true });

  await assert.rejects(Home(), /redirect:\/dashboard/);
  assert.deepEqual(redirects, ["/dashboard"]);
});
