/**
 * obfuscate.cjs
 * Post-build script — runs javascript-obfuscator on JS files in dist/
 * Simplified config for speed. Covers: hex names, string encoding, control flow.
 */
"use strict";

const fs = require("fs");
const path = require("path");
const JavaScriptObfuscator = require("javascript-obfuscator");

const DIST_DIR = path.join(__dirname, "dist");

const OBFUSCATOR_OPTIONS = {
  compact: true,
  controlFlowFlattening: true,
  controlFlowFlatteningThreshold: 0.5,
  deadCodeInjection: false,
  disableConsoleOutput: false,
  identifierNamesGenerator: "hexadecimal",
  log: false,
  numbersToExpressions: true,
  selfDefending: false,
  simplify: true,
  splitStrings: false,
  stringArray: true,
  stringArrayCallsTransform: false,
  stringArrayEncoding: ["base64"],
  stringArrayIndexShift: false,
  stringArrayRotate: false,
  stringArrayShuffle: false,
  stringArrayWrappersCount: 1,
  stringArrayWrappersChainedCalls: false,
  stringArrayWrappersParametersMaxCount: 2,
  stringArrayWrappersType: "function",
  stringArrayThreshold: 0.5,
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
  if (code.length < 200) return;

  try {
    const result = JavaScriptObfuscator.obfuscate(code, OBFUSCATOR_OPTIONS);
    const obfuscated = result.getObfuscatedCode();
    fs.writeFileSync(filePath, obfuscated, "utf8");
    const sizeKb = (Buffer.byteLength(obfuscated) / 1024).toFixed(1);
    console.log(`  ✅ ${path.basename(filePath)} → ${sizeKb} KB`);
  } catch (err) {
    console.error(`  ❌ ${path.basename(filePath)}: ${err.message}`);
  }
}

console.log("\n🔒 Post-build obfuscation starting...\n");

if (!fs.existsSync(DIST_DIR)) {
  console.error("❌ dist/ directory not found. Run 'vite build' first.");
  process.exit(1);
}

const jsFiles = getAllJsFiles(DIST_DIR);
console.log(`  Found ${jsFiles.length} JS file(s)\n`);

for (const file of jsFiles) {
  obfuscateFile(file);
}

// Strip any source maps / sourceURL
for (const file of jsFiles) {
  let code = fs.readFileSync(file, "utf8");
  code = code.replace(/\/\/# sourceMappingURL=.*$/gm, "");
  code = code.replace(/\/\/# sourceURL=.*$/gm, "");
  fs.writeFileSync(file, code, "utf8");
}

console.log("\n🔒 Obfuscation complete.\n");
