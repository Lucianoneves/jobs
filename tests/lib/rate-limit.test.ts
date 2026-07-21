import { beforeEach, describe, expect, it } from "vitest";
import { getClientIp, rateLimit, resetRateLimit } from "@/lib/rate-limit";

describe("rateLimit", () => {
  beforeEach(() => {
    resetRateLimit();
  });

  it("permite requisições até o limite e bloqueia depois", () => {
    for (let i = 0; i < 3; i += 1) {
      expect(rateLimit("key", 3).allowed).toBe(true);
    }

    const blocked = rateLimit("key", 3);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfter).toBeGreaterThan(0);
  });

  it("isola contadores por chave", () => {
    rateLimit("a", 1);
    expect(rateLimit("a", 1).allowed).toBe(false);
    expect(rateLimit("b", 1).allowed).toBe(true);
  });

  it("resetRateLimit zera os contadores", () => {
    rateLimit("key", 1);
    resetRateLimit();
    expect(rateLimit("key", 1).allowed).toBe(true);
  });
});

describe("getClientIp", () => {
  it("usa o primeiro IP de x-forwarded-for", () => {
    const request = new Request("http://localhost", {
      headers: { "x-forwarded-for": "203.0.113.1, 10.0.0.1" },
    });
    expect(getClientIp(request)).toBe("203.0.113.1");
  });

  it("usa x-real-ip quando não há x-forwarded-for", () => {
    const request = new Request("http://localhost", {
      headers: { "x-real-ip": "198.51.100.2" },
    });
    expect(getClientIp(request)).toBe("198.51.100.2");
  });

  it("retorna 'unknown' sem cabeçalhos de IP", () => {
    expect(getClientIp(new Request("http://localhost"))).toBe("unknown");
  });
});
