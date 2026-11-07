// check-tactic.mjs — validates a tactic JSON against template.json.
// Usage: node check-tactic.mjs template.json tactics/<file>.json
// Rules: every template key path must exist in the tactic (keys starting
// with "_" are ignored); extra keys in the tactic are warnings, not
// failures; values may be null (unfilled), "BLANK", "PROVISIONAL: ...",
// or a real value. Exit 0 = pass, 1 = fail.
import fs from "node:fs";

const [templatePath, tacticPath] = process.argv.slice(2);
if (!templatePath || !tacticPath) {
  console.error("usage: node check-tactic.mjs template.json tactics/<file>.json");
  process.exit(2);
}

function keyPaths(obj, prefix = "") {
  const out = [];
  for (const k of Object.keys(obj)) {
    if (k.startsWith("_")) continue;
    const p = prefix ? `${prefix}.${k}` : k;
    out.push(p);
    const v = obj[k];
    if (v !== null && typeof v === "object" && !Array.isArray(v)) {
      out.push(...keyPaths(v, p));
    }
  }
  return out;
}

function getPath(obj, path) {
  return path
    .split(".")
    .reduce((o, k) => (o === undefined || o === null ? undefined : o[k]), obj);
}

const template = JSON.parse(fs.readFileSync(templatePath, "utf8"));
const tactic = JSON.parse(fs.readFileSync(tacticPath, "utf8"));
const tKeys = keyPaths(template);
const aKeys = keyPaths(tactic);
const missing = tKeys.filter((k) => getPath(tactic, k) === undefined);
const extra = aKeys.filter((k) => getPath(template, k) === undefined);
const filled = tKeys.filter((k) => {
  const v = getPath(tactic, k);
  return v !== null && v !== undefined && !(typeof v === "object" && Object.keys(v).length === 0);
});
const blanked = tKeys.filter((k) => getPath(tactic, k) === "BLANK");

console.log(`template keys: ${tKeys.length}`);
console.log(`tactic keys present: ${tKeys.length - missing.length}/${tKeys.length}`);
console.log(`filled (non-null, non-empty): ${filled.length}`);
console.log(`explicit BLANK: ${blanked.length}`);
if (extra.length) console.log(`WARNING extra keys (allowed, review): ${extra.join(", ")}`);
if (missing.length) {
  console.log(`FAIL missing keys: ${missing.join(", ")}`);
  process.exit(1);
}
console.log("PASS");
