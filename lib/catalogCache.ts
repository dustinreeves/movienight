import { prisma } from "./prisma";

const ONE_HOUR_MS = 60 * 60 * 1000;
const ONE_DAY_MS = 24 * ONE_HOUR_MS;

export type CachedPayload = {
  status: "ok" | "not_found" | "error";
  payload: unknown;
};

export async function getCachedPayload(cacheKey: string): Promise<CachedPayload | null> {
  const existing = await prisma.catalogCache.findUnique({ where: { cacheKey } });
  if (!existing) {
    return null;
  }
  if (existing.expiresAt.getTime() < Date.now()) {
    return null;
  }
  return {
    status: "ok",
    payload: JSON.parse(existing.payloadJson)
  };
}

export async function setCachedPayload(options: {
  cacheKey: string;
  payload: unknown;
  ttlMs?: number;
  etag?: string | null;
  lastModified?: string | null;
}): Promise<void> {
  const ttl = options.ttlMs ?? ONE_DAY_MS;
  const now = new Date();
  const expiresAt = new Date(now.getTime() + ttl);
  await prisma.catalogCache.upsert({
    where: { cacheKey: options.cacheKey },
    update: {
      fetchedAt: now,
      expiresAt,
      payloadJson: JSON.stringify(options.payload),
      etag: options.etag ?? null,
      lastModified: options.lastModified ?? null
    },
    create: {
      cacheKey: options.cacheKey,
      fetchedAt: now,
      expiresAt,
      payloadJson: JSON.stringify(options.payload),
      etag: options.etag ?? null,
      lastModified: options.lastModified ?? null
    }
  });
}

export async function setCachedNotFound(cacheKey: string): Promise<void> {
  await setCachedPayload({
    cacheKey,
    payload: { status: "not_found" },
    ttlMs: ONE_HOUR_MS
  });
}

export async function fetchWithCache(url: string, cacheKey: string) {
  const cached = await prisma.catalogCache.findUnique({ where: { cacheKey } });
  if (cached && cached.expiresAt.getTime() > Date.now()) {
    return {
      status: 200,
      payload: JSON.parse(cached.payloadJson)
    };
  }

  const headers: Record<string, string> = {};
  if (cached?.etag) {
    headers["If-None-Match"] = cached.etag;
  }
  if (cached?.lastModified) {
    headers["If-Modified-Since"] = cached.lastModified;
  }

  const response = await fetch(url, { headers });
  if (response.status === 304 && cached) {
    await setCachedPayload({
      cacheKey,
      payload: JSON.parse(cached.payloadJson),
      etag: cached.etag,
      lastModified: cached.lastModified
    });
    return { status: 200, payload: JSON.parse(cached.payloadJson) };
  }

  if (response.status === 404) {
    await setCachedNotFound(cacheKey);
    return { status: 404, payload: { message: "Not found" } };
  }

  if (!response.ok) {
    return { status: response.status, payload: { message: "Upstream error" } };
  }

  const payload = await response.json();
  await setCachedPayload({
    cacheKey,
    payload,
    etag: response.headers.get("etag"),
    lastModified: response.headers.get("last-modified")
  });

  return { status: 200, payload };
}
