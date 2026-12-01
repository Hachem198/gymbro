import { createOpenAI } from "@ai-sdk/openai";

const openrouter = createOpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.OPENROUTER_API_KEY,
});

// OpenRouter serves chat completions. The default provider call uses /responses.
export const planModel = openrouter.chat("deepseek/deepseek-v4.1-flash-1017");
