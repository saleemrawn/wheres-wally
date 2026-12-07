import "dotenv/config";

const requireEnv = (name: string): string => {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
};

const env = Object.freeze({
  PORT: Number(requireEnv("PORT")),
  DATABASE_URL: requireEnv("DATABASE_URL"),
  CORS_ORIGIN: requireEnv("CORS_ORIGIN"),
});

export { env };
