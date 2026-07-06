import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, test } from "node:test";
import {
  getDeepSeekMessageContent,
  getDeepSeekClient,
  getDeepSeekFastModel,
  getDeepSeekReviewModel,
  getDeepSeekWritingModel,
  isDeepSeekThinkingDisabled,
  withDeepSeekJsonMode,
} from "../../src/lib/deepseek";

const originalEnv = { ...process.env };

function restoreEnv() {
  process.env = { ...originalEnv };
}

describe("DeepSeek configuration", () => {
  beforeEach(restoreEnv);
  afterEach(restoreEnv);

  test("uses the required default models per workflow stage", () => {
    delete process.env.DEEPSEEK_FAST_MODEL;
    delete process.env.DEEPSEEK_WRITING_MODEL;
    delete process.env.DEEPSEEK_REVIEW_MODEL;

    assert.equal(getDeepSeekFastModel(), "deepseek-v4-flash");
    assert.equal(getDeepSeekWritingModel(), "deepseek-v4-pro");
    assert.equal(getDeepSeekReviewModel(), "deepseek-v4-pro");
  });

  test("allows each model to be overridden by its dedicated environment variable", () => {
    process.env.DEEPSEEK_FAST_MODEL = "fast-custom";
    process.env.DEEPSEEK_WRITING_MODEL = "writing-custom";
    process.env.DEEPSEEK_REVIEW_MODEL = "review-custom";

    assert.equal(getDeepSeekFastModel(), "fast-custom");
    assert.equal(getDeepSeekWritingModel(), "writing-custom");
    assert.equal(getDeepSeekReviewModel(), "review-custom");
  });

  test("adds JSON response format and disables DeepSeek thinking mode in the request body", () => {
    const params = withDeepSeekJsonMode({
      model: "deepseek-v4-flash",
      messages: [{ role: "user", content: "Réponds en JSON." }],
      temperature: 0.2,
    });

    assert.deepEqual(params.response_format, { type: "json_object" });
    assert.deepEqual(params.thinking, { type: "disabled" });
    assert.equal(isDeepSeekThinkingDisabled(params), true);
  });

  test("extracts assistant content defensively from DeepSeek chat completions", () => {
    assert.equal(
      getDeepSeekMessageContent({
        choices: [{ message: { content: "  {\"ok\":true}  " } }],
      }),
      "{\"ok\":true}",
    );

    assert.equal(
      getDeepSeekMessageContent({
        choices: [{ message: { content: "" } }],
      }),
      null,
    );
  });

  test("fails fast when the API key is missing or still a placeholder", () => {
    process.env.DEEPSEEK_API_KEY = "your_deepseek_api_key_here";

    assert.throws(
      () => getDeepSeekClient(),
      /Clé API DeepSeek non configurée/,
    );
  });
});
