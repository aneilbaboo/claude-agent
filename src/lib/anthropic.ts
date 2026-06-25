import Anthropic from "@anthropic-ai/sdk";

export const ANTHROPIC_FILES_BETA_HEADER = "files-api-2025-04-14";

export function getAnthropicClient() {
  return new Anthropic();
}
