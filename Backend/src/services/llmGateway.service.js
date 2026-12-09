import * as z from "zod";

class LlmGatewayError extends Error {
  constructor(message, { status, code, finishReason } = {}) {
    super(message, { cause: { code, finishReason } });
    this.name = "LlmGatewayError";
    this.status = status;
  }
}

export async function generateStructuredOutput({ name, schema, prompt, systemInstruction }) {
  const { LITELLM_BASE_URL = "http://127.0.0.1:4100/v1", LITELLM_MASTER_KEY } = process.env;
  if (!LITELLM_MASTER_KEY) {
    throw new LlmGatewayError("LiteLLM gateway key is missing.", { code: "MISSING_GATEWAY_KEY" });
  }

  const messages = [{ role: "user", content: prompt }];
  if (systemInstruction) messages.unshift({ role: "system", content: systemInstruction });
  const { $schema, ...jsonSchema } = z.toJSONSchema(schema);
  let response;
  let body;
  try {
    response = await fetch(`${LITELLM_BASE_URL.replace(/\/+$/, "")}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${LITELLM_MASTER_KEY}` },
      body: JSON.stringify({
        model: "interviewiq",
        messages,
        response_format: {
          type: "json_schema",
          json_schema: { name, strict: true, schema: jsonSchema },
        },
      }),
      signal: AbortSignal.timeout(125_000),
    });
    if (response.ok) body = await response.json();
    else await response.body?.cancel();
  } catch (error) {
    const code = error.name === "TimeoutError" ? "GATEWAY_TIMEOUT"
      : error.name === "SyntaxError" ? "INVALID_GATEWAY_RESPONSE"
        : "GATEWAY_UNREACHABLE";
    throw new LlmGatewayError("LiteLLM gateway request failed.", { status: response?.status, code });
  }
  if (!response.ok) {
    throw new LlmGatewayError("LiteLLM gateway returned an error.", {
      status: response.status,
      code: "GATEWAY_HTTP_ERROR",
    });
  }

  const choice = body?.choices?.[0];
  const content = choice?.message?.content;
  if (typeof content !== "string" || !content.trim()) {
    throw new LlmGatewayError("LiteLLM returned an empty completion.", {
      code: "EMPTY_MODEL_RESPONSE",
      finishReason: choice?.finish_reason,
    });
  }
  let output;
  try {
    output = JSON.parse(content);
  } catch {
    throw new LlmGatewayError("LiteLLM returned invalid structured output.", { code: "INVALID_MODEL_JSON" });
  }
  return schema.parse(output);
}
