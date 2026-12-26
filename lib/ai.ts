const AI_MODELS = [
  "nvidia/nemotron-3.5-super-vl:free",
  "google/gemma-4-26b-a4b-it:free",
  "google/gemma-4-31b-it:free",
  "nvidia/nemotron-3.5-lightning:free",
];

function appUrl() {
  if (process.env.NEXT_PUBLIC_APP_URL) return process.env.NEXT_PUBLIC_APP_URL;
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return "http://localhost:3000";
}

function messageText(message: { content?: unknown } | undefined) {
  const content = message?.content;
  if (typeof content === "string") return content;
  if (Array.isArray(content)) {
    return content
      .map((part) => {
        if (typeof part === "string") return part;
        if (part && typeof part === "object" && "text" in part) {
          return typeof part.text === "string" ? part.text : "";
        }
        return "";
      })
      .join("");
  }
  return "";
}

export async function completeWithFallback(options: {
  system: string;
  messages: { role: string; content: string }[];
  temperature?: number;
  maxTokens?: number;
  timeoutMs?: number;
  accept?: (text: string) => boolean;
}) {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    throw new Error("OPENROUTER_API_KEY is not set");
  }

  const timeoutMs = options.timeoutMs ?? 20000;
  let lastError: unknown = null;

  for (const modelName of AI_MODELS) {
    try {
      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          "HTTP-Referer": appUrl(),
          "X-Title": "Viora AI Trip Planner",
        },
        body: JSON.stringify({
          model: modelName,
          messages: [
            { role: "system", content: options.system },
            ...options.messages.map((message) => ({
              role: message.role,
              content: message.content,
            })),
          ],
          temperature: options.temperature ?? 0.7,
          reasoning: { effort: "none" },
          response_format: { type: "json_object" },
          ...(options.maxTokens ? { max_tokens: options.maxTokens } : {}),
        }),
        signal: AbortSignal.timeout(timeoutMs),
      });

      const payload = (await response.json()) as {
        error?: { message?: string };
        choices?: Array<{ message?: { content?: unknown; reasoning?: unknown } }>;
      };

      if (!response.ok || payload.error) {
        lastError = payload.error?.message ?? `Model ${modelName} returned ${response.status}`;
        console.warn(`Model ${modelName} call failed:`, lastError);
        continue;
      }

      const message = payload.choices?.[0]?.message;
      const rawContent =
        messageText(message) ||
        (typeof message?.reasoning === "string" ? message.reasoning : "");

      if (!rawContent.trim()) {
        lastError = new Error(`Model ${modelName} returned empty content`);
        continue;
      }

      if (options.accept && !options.accept(rawContent)) {
        lastError = new Error(`Model ${modelName} returned unusable content`);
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
