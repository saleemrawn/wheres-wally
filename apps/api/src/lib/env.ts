import "dotenv/config";

const requireEnv = (name: string): string => {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
};

// How many proxies sit in front of the app. Not "true": that would trust
// addresses a client puts in X-Forwarded-For and let it dodge the rate limits.
const parseTrustProxy = (value = "0"): number => {
  if (!/^\d+$/.test(value)) {
    throw new Error(
      `TRUST_PROXY must be a whole number of proxy hops, got "${value}"`,
    );
  }
  return Number(value);
};

const env = Object.freeze({
  PORT: Number(requireEnv("PORT")),
  DATABASE_URL: requireEnv("DATABASE_URL"),
  CORS_ORIGIN: requireEnv("CORS_ORIGIN"),
  TRUST_PROXY: parseTrustProxy(process.env["TRUST_PROXY"]),
});

export { env };
