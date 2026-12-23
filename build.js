#!/usr/bin/env node
/**
 * @fileoverview
 * Creates a drawio library with all simple-icons icons.
 */

import fs from "node:fs";
import zlib from "node:zlib";
import * as icons from "simple-icons";

const ICON_SIZE = 64;
const SVG_TITLE_EXPR = /<title>([^<]+)</;

const extractHtmlEncodedIconTitle = (svg) => svg.match(SVG_TITLE_EXPR)[1];

const simplifyHexIfPossible = (hex) => {
  if (hex[0] === hex[1] && hex[2] === hex[3] && hex[4] == hex[5]) {
    return `${hex[0]}${hex[2]}${hex[4]}`;
  }
  return hex;
};

const mxGraph = (svg) => {
  return (
    `<mxGraphModel>` +
    `<root>` +
    `<mxCell id="0" />` +
    `<mxCell id="1" parent="0" />` +
    `<mxCell` +
    ` id="2"` +
    ` style="` +
    `shape=image;` +
    `editableCssRules=.*;` +
    `labelPosition=center;` +
    `verticalLabelPosition=bottom;` +
    `verticalAlign=top;` +
    `aspect=fixed;` +
    `image=data:image/svg+xml,${Buffer.from(svg).toString("base64")};` +
    `"` +
    ` vertex="1"` +
    ` parent="1"` +
    `>` +
    `<mxGeometry width="${ICON_SIZE}" height="${ICON_SIZE}" as="geometry" />` +
    `</mxCell>` +
    `</root>` +
    `</mxGraphModel>`
  );
};

const encodeMxGraph = (xml) => encodeURIComponent(xml).replace("*", "%2A");

const buildEntry = (icon) => {
  const styledSvg =
    `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">` +
    `<style>*{fill:#${simplifyHexIfPossible(icon.hex)}}</style>` +
    `<path d="${icon.path}"/>` +
    `</svg>`;

  const buffer = zlib.deflateSync(encodeMxGraph(mxGraph(styledSvg)));
  return {
    xml: buffer.slice(2, buffer.length - 4).toString("base64"),
    h: ICON_SIZE,
    w: ICON_SIZE,
    title: extractHtmlEncodedIconTitle(icon.svg),
  };
};

const writeLibrary = (file, title, entries) => {
  fs.writeFileSync(
    file,
    `<mxlibrary title="${title}">${JSON.stringify(entries)}</mxlibrary>`
  );
};

const allIcons = Object.values(icons);

const selectIcons = () => {
  const parse = (value) =>
    value === undefined ? null : new Set(value.toLowerCase().split(",").map((s) => s.trim()));
  const slugs = parse(process.env.SI_DRAWIO_SLUGS_FILTER);
  const initials = parse(process.env.SI_DRAWIO_ALPHABET_FILTER);
  if (!slugs && !initials) throw new Error("Specify a slug or alphabet filter");

  const known = new Set(allIcons.map((icon) => icon.slug));
  for (const slug of slugs ?? []) {
    if (!known.has(slug)) throw new Error(`Unknown icon slug "${slug}"`);
  }
  for (const initial of initials ?? []) {
    if (!/^[a-z0-9]$/.test(initial)) throw new Error(`Invalid initial "${initial}"`);
  }
  const selected = allIcons.filter(({ slug }) =>
    (!slugs || slugs.has(slug)) && (!initials || initials.has(slug[0]))
  );
  if (!selected.length) throw new Error("No icons match the selected filters");
  return selected;
};

if (process.argv.includes("--custom")) {
  const entries = selectIcons().map(buildEntry);
  fs.mkdirSync("dist", { recursive: true });
  writeLibrary("dist/custom.xml", "Simple Icons - Custom", entries);
} else if (process.argv.includes("--partials")) {
  fs.mkdirSync("dist/partials", { recursive: true });
  const groups = Map.groupBy(allIcons, ({ slug }) =>
    /^[0-9]/.test(slug) ? "0-9" : slug[0]
  );
  for (const [key, group] of groups) {
    writeLibrary(`dist/partials/${key}.xml`, `Simple Icons - ${key}`, group.map(buildEntry));
  }
} else {
  writeLibrary("simple-icons.xml", "Simple Icons", allIcons.map(buildEntry));
}
