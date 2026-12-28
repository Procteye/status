// The published pages: head tags, the not-found page's paths, honest labels.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

const site = new URL("../../site/", import.meta.url);
const read = (name) => readFileSync(new URL(name, site), "utf8");
const index = read("index.html");
const missing = read("404.html");

test("each page has one title and description", () => {
  for (const html of [index, missing]) {
    assert.equal(html.match(/<title>[^<]+<\/title>/g)?.length, 1);
    assert.equal(html.match(/<meta name="description" content="[^"]+">/g)?.length, 1);
  }
  assert.match(index, /<link rel="canonical" href="https:\/\/status\.procteye\.com\/">/);
});

test("the not-found page stays out of search results and links home", () => {
  assert.match(missing, /<meta name="robots" content="noindex">/);
  assert.match(missing, /<h1>Page not found<\/h1>/);
  assert.match(missing, /href="\.\/"/);
});

test("the not-found page sets its base before anything loads", () => {
  assert.ok(missing.indexOf("<base ") < missing.search(/<(link|script src)/));
});

test("local files the pages load exist", () => {
  for (const html of [index, missing])
    for (const [, path] of html.matchAll(/(?:src|href)="((?:brand|fonts)\/[^"?]+|[\w-]+\.(?:js|css))[^"]*"/g))
      assert.ok(existsSync(new URL(path, site)), path);
});

test("the feed is called a feed, not a subscription", () => {
  for (const html of [index, missing]) assert.doesNotMatch(html, /Subscribe/);
  assert.match(index, /don't send status updates by email/);
});
