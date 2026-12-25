import OpenAI from "openai";

export const openai = new OpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.OPENROUTER_API_KEY,
  defaultHeaders: {
    "HTTP-Referer": "http://localhost:3000",
    "X-Title": "Viora AI Trip Planner",
  },
});

export const AI_MODELS = [
  "openrouter/free",
  "google/gemma-4-31b-it:free",
  "google/gemma-4-26b-a4b-it:free",
  "nvidia/nemotron-3-nano-30b-a3b:free",
  "nvidia/nemotron-3-super-120b-a12b:free",
  "liquid/lfm-2.5-2.6b:free",
  "openai/gpt-oss-20b:free",
];

export async function completeWithFallback(options: {
  system: string;
  messages: { role: string; content: string }[];
  temperature?: number;
  maxTokens?: number;
}) {
  let lastError: unknown = null;

  for (const modelName of AI_MODELS) {
    try {
      const completion = await openai.chat.completions.create({
        model: modelName,
        messages: [
          { role: "system", content: options.system },
          ...options.messages.map((message) => ({
            role: message.role as "user" | "assistant" | "system",
            content: message.content,
          })),
        ],
        temperature: options.temperature ?? 0.7,
        ...(options.maxTokens ? { max_tokens: options.maxTokens } : {}),
      });

      if ((completion as { error?: unknown })?.error) {
        lastError = (completion as { error?: unknown }).error;
        continue;
      }

      const rawContent = completion?.choices?.[0]?.message?.content ?? "";
      if (!rawContent.trim()) {
        continue;
      }

      return rawContent;
    } catch (error) {
      lastError = error;
      console.warn(`Model ${modelName} call failed:`, error);
    }
  }

  throw lastError ?? new Error("All AI models failed");
}
