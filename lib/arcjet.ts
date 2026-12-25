import arcjet, { tokenBucket } from "@arcjet/next";

const arcjetKey = process.env.ARCJET_KEY;

const aj = arcjetKey
  ? arcjet({
      key: arcjetKey,
      rules: [
        tokenBucket({
          mode: "LIVE",
          characteristics: ["userId"],
          refillRate: 20,
          interval: 86400,
          capacity: 40,
        }),
      ],
    })
  : null;

export async function protectAiRoute(req: Request, userId: string) {
  if (!aj) return { allowed: true as const };

  const decision = await aj.protect(req, { userId, requested: 1 });
  if (decision.isDenied()) {
    return { allowed: false as const, reason: decision.reason };
  }

  return { allowed: true as const };
}
