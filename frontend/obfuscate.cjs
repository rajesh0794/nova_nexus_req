/**
 * obfuscate.js
 * Post-build script — runs javascript-obfuscator on every .js file in dist/
 * to make DevTools Sources tab show unreadable code.
 *
 * Run: node obfuscate.js
 */
"use strict";

const fs = require("fs");
const path = require("path");
const JavaScriptObfuscator = require("javascript-obfuscator");

const DIST_DIR = path.join(__dirname, "..", "dist");

const OBFUSCATOR_OPTIONS = {
  // Core obfuscation — maximum protection
  compact: true,
  controlFlowFlattening: true,
  controlFlowFlatteningThreshold: 0.75,
  deadCodeInjection: true,
  deadCodeInjectionThreshold: 0.4,
  debugProtection: false, // don't use this, it breaks the page
  disableConsoleOutput: true,
  identifierNamesGenerator: "hexadecimal",
  log: false,
  numbersToExpressions: true,
  renameGlobals: false,
  selfDefending: true,
  simplify: true,
  splitStrings: true,
  splitStringsChunkLength: 15,
  stringArray: true,
  stringArrayCallsTransform: true,
  stringArrayCallsTransformThreshold: 0.75,
  stringArrayEncoding: ["base64"],
  stringArrayIndexShift: true,
  stringArrayRotate: true,
  stringArrayShuffle: true,
  stringArrayWrappersCount: 2,
  stringArrayWrappersChainedCalls: true,
  stringArrayWrappersParametersMaxCount: 4,
  stringArrayWrappersType: "function",
  stringArrayThreshold: 0.75,
  target: "browser",
  transformObjectKeys: true,
  unicodeEscapeSequence: false,
};

function getAllJsFiles(dir) {
  const results = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...getAllJsFiles(fullPath));
    } else if (entry.name.endsWith(".js")) {
      results.push(fullPath);
    }
  }
  return results;
}

function obfuscateFile(filePath) {
  const code = fs.readFileSync(filePath, "utf8");
  if (code.length < 100) return; // skip tiny files

  try {
    const result = JavaScriptObfuscator.obfuscate(code, OBFUSCATOR_OPTIONS);
    fs.writeFileSync(filePath, result.getObfuscatedCode(), "utf8");
    const sizeKb = (Buffer.byteLength(result.getObfuscatedCode()) / 1024).toFixed(1);
    console.log(`  ✅ ${path.basename(filePath)} → ${sizeKb} KB`);
  } catch (err) {
    console.error(`  ❌ ${path.basename(filePath)}: ${err.message}`);
  }
}

// ── Main ──────────────────────────────────────
console.log("\n🔒 Post-build obfuscation starting...\n");

if (!fs.existsSync(DIST_DIR)) {
  console.error("❌ dist/ directory not found. Run 'vite build' first.");
  process.exit(1);
}

const jsFiles = getAllJsFiles(DIST_DIR);
console.log(`  Found ${jsFiles.length} JS file(s) in dist/\n`);

for (const file of jsFiles) {
  obfuscateFile(file);
}

// Also strip any inline source maps or sourceURL references
for (const file of jsFiles) {
  let code = fs.readFileSync(file, "utf8");
  // Remove any sourceURL or sourceMappingURL
  code = code.replace(/\/\/# sourceMappingURL=.*$/gm, "");
  code = code.replace(/\/\/# sourceURL=.*$/gm, "");
  fs.writeFileSync(file, code, "utf8");
}

console.log("\n🔒 Obfuscation complete.\n");
