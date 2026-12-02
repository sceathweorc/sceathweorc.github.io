// Run by `npm run build`, after the client and server bundles exist. Writes
// the page's HTML into dist/index.html so the site reads without JavaScript.

import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const DIST = "dist";
const BODY_SLOT = "<div id=\"root\"></div>";

// The server bundle is build output with no declarations of its own. This is
// the part of src/entry-server.tsx the script uses.
type ServerEntry = {
	render: () => string;
};

const entry = (await import(
	pathToFileURL(join("dist-ssr", "entry-server.js")).href
)) as ServerEntry;

const file = join(DIST, "index.html");
const template = readFileSync(file, "utf8");
if (!template.includes(BODY_SLOT)) {
	throw new Error(`prerender: ${file} has no ${BODY_SLOT} to fill`);
}

// Function replacement: a "$&" in the page text is text, not a pattern.
writeFileSync(file, template.replace(BODY_SLOT, () => `<div id="root">${entry.render()}</div>`));
console.log("prerendered 1 page");
