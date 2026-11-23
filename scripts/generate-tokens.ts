import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const TOKENS_PATH = resolve(ROOT, "src/tokens/tokens.json");
const OUTPUT_PATH = resolve(ROOT, "src/styles/tokens.css");

// ─── Types ───────────────────────────────────────────────────────────────────

type ModeValue = string | number | { $value: string | number; $alpha?: string | number };
type TokenLeaf = {
  $value: string | number;
  $type?: string;
  $alpha?: string | number;
  // Figma "Surface" collection modes, keyed by surface number. $value is
  // Surface 0; each entry here overrides it under [data-surface="<key>"].
  $modes?: Record<string, ModeValue>;
};
type TokenNode = TokenLeaf | { [key: string]: TokenNode };

function isLeaf(node: unknown): node is TokenLeaf {
  return typeof node === "object" && node !== null && "$value" in node;
}

// ─── Reference resolver ──────────────────────────────────────────────────────

const REF_RE = /^\{([^}]+)\}$/;

function getByPath(root: Record<string, unknown>, dotPath: string): unknown {
  return dotPath.split(".").reduce<unknown>((cur, key) => {
    if (cur && typeof cur === "object") return (cur as Record<string, unknown>)[key];
    return undefined;
  }, root);
}

function resolveValue(raw: string | number, root: Record<string, unknown>): string {
  const str = String(raw);
  const match = str.match(REF_RE);
  if (!match) return str;

  const refPath = match[1];
  const target = getByPath(root, refPath);

  if (target == null) {
    process.stderr.write(`  ⚠  unresolved reference: {${refPath}}\n`);
    return str;
  }

  if (isLeaf(target)) return resolveLeaf(target, root);
  if (typeof target === "string" || typeof target === "number") return String(target);

  process.stderr.write(`  ⚠  reference resolved to non-scalar: {${refPath}}\n`);
  return str;
}

// Mirrors Figma's per-fill opacity on a color variable: a hex $value plus an
// $alpha (0–1, usually a {opacity.*} reference) becomes rgba().
function withAlpha(hex: string, alpha: string): string {
  const m = hex.match(/^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i);
  if (!m) {
    process.stderr.write(`  ⚠  $alpha needs a 6-digit hex color, got: ${hex}\n`);
    return hex;
  }
  const [r, g, b] = m.slice(1).map((h) => parseInt(h, 16));
  return `rgba(${r},${g},${b},${alpha})`;
}

function resolveLeaf(leaf: TokenLeaf, root: Record<string, unknown>): string {
  const value = resolveValue(leaf.$value, root);
  return leaf.$alpha == null ? value : withAlpha(value, resolveValue(leaf.$alpha, root));
}

// ─── Path → CSS var name ─────────────────────────────────────────────────────

// camelCase keys to kebab-case; everything else passes through unchanged
function toKebab(key: string): string {
  return key.replace(/([A-Z])/g, "-$1").toLowerCase();
}

// ─── Token walker ─────────────────────────────────────────────────────────────

function collectVars(
  node: Record<string, TokenNode>,
  path: string[],
  root: Record<string, unknown>,
  out: Map<string, string>,
  modeOut: Map<string, Map<string, string>>
): void {
  for (const [key, child] of Object.entries(node)) {
    if (key.startsWith("$") || key.startsWith("_")) continue;

    const parts = [...path, toKebab(key)];

    if (isLeaf(child)) {
      const varName = "--" + parts.join("-");
      out.set(varName, resolveLeaf(child, root));
      for (const [mode, modeValue] of Object.entries(child.$modes ?? {})) {
        const leaf = typeof modeValue === "object" ? modeValue : { $value: modeValue };
        if (!modeOut.has(mode)) modeOut.set(mode, new Map());
        modeOut.get(mode)!.set(varName, resolveLeaf(leaf, root));
      }
    } else if (child && typeof child === "object") {
      collectVars(child as Record<string, TokenNode>, parts, root, out, modeOut);
    }
  }
}

// ─── Main ─────────────────────────────────────────────────────────────────────
// Site is dark-only — there is no separate light-mode token set anymore, so
// everything just collects into one flat :root block.

const SKIP_KEYS = new Set(["primitive", "_meta"]);

const tokens = JSON.parse(readFileSync(TOKENS_PATH, "utf-8")) as Record<string, TokenNode>;

const vars = new Map<string, string>();
const modeVars = new Map<string, Map<string, string>>();

for (const [key, section] of Object.entries(tokens)) {
  if (SKIP_KEYS.has(key)) continue;
  collectVars(section as Record<string, TokenNode>, [key], tokens as Record<string, unknown>, vars, modeVars);
}

// Sort alphabetically by variable name
const sorted = [...vars.entries()].sort(([a], [b]) => a.localeCompare(b));

// ─── Emit CSS ─────────────────────────────────────────────────────────────────

const lines = sorted.map(([name, value]) => `  ${name}: ${value};`);

const modeBlocks = [...modeVars.entries()]
  .sort(([a], [b]) => a.localeCompare(b))
  .flatMap(([mode, modeMap]) => [
    "",
    `[data-surface="${mode}"] {`,
    ...[...modeMap.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([name, value]) => `  ${name}: ${value};`),
    "}",
  ]);

const css = [
  "/* Auto-generated — do not edit by hand */",
  "/* Regenerate: npm run tokens        */",
  "",
  ":root {",
  ...lines,
  "}",
  ...modeBlocks,
  "",
].join("\n");

mkdirSync(dirname(OUTPUT_PATH), { recursive: true });
writeFileSync(OUTPUT_PATH, css, "utf-8");

console.log(`✓  ${sorted.length} variables → ${OUTPUT_PATH}`);
