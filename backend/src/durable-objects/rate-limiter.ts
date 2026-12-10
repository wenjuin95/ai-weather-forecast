import { DurableObject } from "cloudflare:workers";

interface RateLimitResponse {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAt: number;
}

export class RateLimiter extends DurableObject<Env> {
  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);

    this.ctx.storage.sql.exec(`
      CREATE TABLE IF NOT EXISTS rate_limits (
        key TEXT PRIMARY KEY,
        window_start INTEGER NOT NULL,
        count INTEGER NOT NULL
      )
    `);
  }

  async checkLimit(
    key: string,
    limit: number,
    windowMs: number,
  ): Promise<RateLimitResponse> {
    const now = Date.now();
    const windowStart = Math.floor(now / windowMs) * windowMs;

    const result = this.ctx.storage.sql
      .exec<{ count: number }>(
        `INSERT INTO rate_limits (key, window_start, count)
         VALUES (?, ?, 1)
         ON CONFLICT(key) DO UPDATE SET
           window_start = excluded.window_start,
           count = CASE
             WHEN rate_limits.window_start = excluded.window_start
             THEN rate_limits.count + 1
             ELSE 1
           END
         RETURNING count`,
        key,
        windowStart,
      )
      .toArray()[0];

    const count = result.count;

    return {
      allowed: count <= limit,
      limit,
      remaining: Math.max(0, limit - count),
      resetAt: windowStart + windowMs,
    };
  }

  async fetch(request: Request): Promise<Response> {
    if (request.method !== "POST") {
      return Response.json(
        { success: false, message: "Method not allowed." },
        { status: 405 },
      );
    }

    try {
      const body = (await request.json()) as {
        key: string;
        limit: number;
        windowMs: number;
      };

      if (
        typeof body.key !== "string" ||
        !body.key ||
        !Number.isInteger(body.limit) ||
        body.limit < 1 ||
        !Number.isInteger(body.windowMs) ||
        body.windowMs < 1
      ) {
        return Response.json(
          { success: false, message: "Invalid rate limit configuration." },
          { status: 400 },
        );
      }

      const result = await this.checkLimit(body.key, body.limit, body.windowMs);

      return Response.json(result);
    } catch {
      return Response.json(
        { success: false, message: "Rate limiter request failed." },
        { status: 400 },
      );
    }
  }
}
