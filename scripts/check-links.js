"use strict";

const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const htmlPath = path.join(root, "index.html");
const html = fs.readFileSync(htmlPath, "utf8");
const ids = new Set();
const duplicateIds = new Set();
const errors = [];
const warnings = [];

for (const match of html.matchAll(/\bid=["']([^"']+)["']/g)) {
  if (ids.has(match[1])) duplicateIds.add(match[1]);
  ids.add(match[1]);
}

for (const id of duplicateIds) {
  errors.push(`Duplicate id: #${id}`);
}

for (const match of html.matchAll(/\bhref=["']#([^"']+)["']/g)) {
  const fragment = decodeURIComponent(match[1]);
  if (!ids.has(fragment)) errors.push(`Missing in-page target: #${fragment}`);
}

const expectedPlaceholders = new Set(["assets/cv.pdf"]);
for (const match of html.matchAll(/\b(?:href|src)=["']([^"']+)["']/g)) {
  const value = match[1];
  if (
    !value ||
    value.startsWith("#") ||
    value.startsWith("//") ||
    /^[a-z][a-z\d+.-]*:/i.test(value)
  ) {
    continue;
  }

  const pathname = decodeURIComponent(value.split(/[?#]/, 1)[0]);
  if (!pathname) continue;

  const target = path.resolve(root, pathname.replace(/^\/+/, ""));
  if (fs.existsSync(target)) continue;

  if (expectedPlaceholders.has(path.relative(root, target).replace(/\\/g, "/"))) {
    warnings.push(`Expected placeholder is not present yet: ${value}`);
  } else {
    errors.push(`Missing local file: ${value}`);
  }
}

for (const warning of warnings) console.warn(`WARN: ${warning}`);
for (const error of errors) console.error(`ERROR: ${error}`);

if (errors.length) process.exitCode = 1;
else console.log(`Link check passed with ${warnings.length} expected placeholder(s).`);
