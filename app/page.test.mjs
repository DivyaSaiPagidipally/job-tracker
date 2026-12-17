import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import Module from "node:module";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

// Load the real home page, replacing only Kinde auth and the Next.js redirect.
function loadPage(overrides) {
  const filename = fileURLToPath(new URL("./page.tsx", import.meta.url));
  const source = readFileSync(filename, "utf8");
  const compiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true, jsx: ts.JsxEmit.ReactJSX },
  }).outputText;
  const mod = new Module(filename);
  mod.filename = filename;
  mod.paths = Module._nodeModulePaths(filename.substring(0, filename.lastIndexOf("/")));
  const originalRequire = mod.require.bind(mod);
  mod.require = (id) => Object.hasOwn(overrides, id) ? overrides[id] : originalRequire(id);
  mod._compile(compiled, filename);
  return mod.exports.default;
}

let authenticated;
let redirectedTo;
const Home = loadPage({
  "@kinde-oss/kinde-auth-nextjs/server": {
    getKindeServerSession: () => ({ isAuthenticated: async () => authenticated }),
  },
  "next/navigation": {
    redirect: (url) => {
      redirectedTo = url;
      throw new Error("NEXT_REDIRECT");
    },
  },
  "@kinde-oss/kinde-auth-nextjs/components": {
    LoginLink: ({ children, className }) => React.createElement("a", { href: "/login", className }, children),
    RegisterLink: ({ children, className }) => React.createElement("a", { href: "/register", className }, children),
  },
});

async function renderSignedOut() {
  authenticated = false;
  return renderToStaticMarkup(await Home());
}

beforeEach(() => {
  authenticated = false;
  redirectedTo = undefined;
});

test("signed-out home page shows a How it works heading between the intro and the buttons", async () => {
  const html = await renderSignedOut();
  const intro = html.indexOf("Manage your job applications");
  const heading = html.indexOf(">How it works</h2>");
  const signIn = html.indexOf(">Sign in</a>");
  assert.ok(intro >= 0, "intro paragraph present");
  assert.ok(heading > intro, "heading comes after the intro");
  assert.ok(signIn > heading, "buttons come after the heading");
});

test("How it works is an ordered list of exactly three steps in order, each with a description", async () => {
  const html = await renderSignedOut();
  const list = html.match(/<ol[^>]*>(.*?)<\/ol>/s);
  assert.ok(list, "ordered list present");
  const items = [...list[1].matchAll(/<li[^>]*>(.*?)<\/li>/gs)].map((m) => m[1]);
  assert.equal(items.length, 3);
  const expected = [
    ["Add an application", "Save the company, role and date you applied in one place."],
    ["Track its status", "Update each application as it moves from applied to interview to offer."],
    ["Land the job", "See all your progress at a glance and know what to do next."],
  ];
  expected.forEach(([title, description], i) => {
    assert.ok(items[i].includes(title), `step ${i + 1} title is "${title}"`);
    assert.ok(items[i].includes(description), `step ${i + 1} description`);
  });
});

test("signed-out home page keeps the Sign in and Create an account buttons", async () => {
  const html = await renderSignedOut();
  assert.match(html, /<a href="\/login"[^>]*>Sign in<\/a>/);
  assert.match(html, /<a href="\/register"[^>]*>Create an account<\/a>/);
});

test("signed-in visit still redirects to /dashboard", async () => {
  authenticated = true;
  await assert.rejects(() => Home(), /NEXT_REDIRECT/);
  assert.equal(redirectedTo, "/dashboard");
});
