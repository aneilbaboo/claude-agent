import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

const redis = Redis.fromEnv();

export const rateLimitByToken = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(20, "1 h"),
  prefix: "rl:token",
});

export const rateLimitByIp = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(30, "1 h"),
  prefix: "rl:ip",
});

export async function checkRateLimit(token: string, ip: string) {
  const [tokenResult, ipResult] = await Promise.all([
    rateLimitByToken.limit(token),
    rateLimitByIp.limit(ip),
  ]);

  if (!tokenResult.success || !ipResult.success) {
    const resetMs = Math.max(tokenResult.reset, ipResult.reset);
    return { allowed: false as const, resetMs };
  }

  return { allowed: true as const };
}
