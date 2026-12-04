import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import Module, { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const require = createRequire(import.meta.url);
const { renderToStaticMarkup } = require("react-dom/server");
const React = require("react");

// Load the real home page while replacing Kinde and Next navigation with stubs.
// Only the page's rendered output is under test; no auth provider or server is needed.
function loadTypeScript(path, overrides = {}) {
  const filename = fileURLToPath(new URL(path, import.meta.url));
  const source = readFileSync(filename, "utf8");
  const compiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      esModuleInterop: true,
      jsx: ts.JsxEmit.ReactJSX,
    },
    fileName: filename,
  }).outputText;
  const mod = new Module(filename);
  mod.filename = filename;
  mod.paths = Module._nodeModulePaths(filename.substring(0, filename.lastIndexOf("/")));
  const originalRequire = mod.require.bind(mod);
  mod.require = (id) => (Object.hasOwn(overrides, id) ? overrides[id] : originalRequire(id));
  mod._compile(compiled, filename);
  return mod.exports;
}

function loadHomePage({ authenticated }) {
  const redirects = [];
  const page = loadTypeScript("./page.tsx", {
    "@kinde-oss/kinde-auth-nextjs/server": {
      getKindeServerSession: () => ({ isAuthenticated: async () => authenticated }),
    },
    "next/navigation": {
      redirect: (to) => {
        redirects.push(to);
        throw new Error(`REDIRECT:${to}`);
      },
    },
    "@kinde-oss/kinde-auth-nextjs/components": {
      LoginLink: ({ children, ...props }) => React.createElement("a", { href: "/api/auth/login", ...props }, children),
      RegisterLink: ({ children, ...props }) => React.createElement("a", { href: "/api/auth/register", ...props }, children),
    },
  });
  return { Home: page.default, redirects };
}

test("main page renders a tracker@2026 footer for signed-out visitors", async () => {
  const { Home } = loadHomePage({ authenticated: false });
  const html = renderToStaticMarkup(await Home());

  assert.match(html, /<footer[^>]*>[^<]*tracker@2026[^<]*<\/footer>/);
});

test("main page keeps the tracker@2026 footer outside the main content", async () => {
  const { Home } = loadHomePage({ authenticated: false });
  const html = renderToStaticMarkup(await Home());

  const mainEnd = html.indexOf("</main>");
  const footerStart = html.indexOf("<footer");
  assert.ok(mainEnd !== -1, "main element should be rendered");
  assert.ok(footerStart > mainEnd, "footer should follow the main element");
});

test("authenticated visitors are redirected to the dashboard without a footer", async () => {
  const { Home, redirects } = loadHomePage({ authenticated: true });

  await assert.rejects(() => Home(), /REDIRECT:\/dashboard/);
  assert.deepEqual(redirects, ["/dashboard"]);
});
