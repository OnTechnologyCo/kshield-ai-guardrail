import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildOpenApiSpec } from "../src/openapi.js";
import { PLAYGROUND_HTML } from "../src/playground-html.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

const openapiDir = path.join(rootDir, "openapi");
const publicDir = path.join(rootDir, "public");
fs.mkdirSync(openapiDir, { recursive: true });
fs.mkdirSync(publicDir, { recursive: true });

const spec = buildOpenApiSpec("https://kshield-ai-guardrail-api.workers.dev");
fs.writeFileSync(path.join(openapiDir, "kshield-openapi-3.1.json"), JSON.stringify(spec, null, 2), "utf8");
fs.writeFileSync(path.join(publicDir, "playground.html"), PLAYGROUND_HTML, "utf8");

console.log("Exported openapi/kshield-openapi-3.1.json and public/playground.html");
