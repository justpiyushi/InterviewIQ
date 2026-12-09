import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parse } from "dotenv";

const envFile = new URL("../.env", import.meta.url);
let localEnv = {};
try {
  localEnv = parse(readFileSync(envFile));
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}

const env = { ...process.env };
env.LITELLM_LOCAL_MODEL_COST_MAP ??= "true";
env.PYTHONIOENCODING ??= "utf-8";
env.CUSTOM_TIKTOKEN_CACHE_DIR ??= fileURLToPath(new URL("../.venv-litellm/tokenizer-cache", import.meta.url));
for (const key of ["GEMINI_API_KEY", "GROQ_API_KEY", "LITELLM_MASTER_KEY"]) {
  env[key] ??= localEnv[key];
  if (key === "GEMINI_API_KEY" && !env[key]?.trim()) {
    env[key] = process.env.GOOGLE_API_KEY ?? localEnv.GOOGLE_API_KEY;
  }
  if (!env[key]?.trim()) {
    console.error(`Set ${key} in Backend/.env before starting LiteLLM.`);
    process.exit(1);
  }
}

const executable = process.platform === "win32" ? "Scripts/litellm.exe" : "bin/litellm";
const command = fileURLToPath(new URL(`../.venv-litellm/${executable}`, import.meta.url));
const gateway = spawn(command, ["--config", "config.yaml", "--host", "127.0.0.1", "--port", "4100"], {
  cwd: fileURLToPath(new URL(".", import.meta.url)),
  env,
  stdio: "inherit",
});

gateway.on("error", (error) => {
  console.error(error.code === "ENOENT"
    ? "Install LiteLLM in Backend/.venv-litellm using gateway/requirements.txt."
    : `LiteLLM could not start (${error.code}).`);
  process.exitCode = 1;
});
gateway.on("exit", (code, signal) => {
  process.exitCode = code ?? (signal === "SIGINT" ? 130 : 1);
});
