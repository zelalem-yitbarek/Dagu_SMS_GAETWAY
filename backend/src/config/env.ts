import "dotenv/config";

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
}

export const env = {
  port: Number(process.env.PORT) || 3001,
  /** Read lazily so tests can run without a real database URL */
  mongoUri: () => required("MONGO_URI"),
  /** Deployed frontend URL(s), comma-separated. Local dev origins are always allowed (see app.ts) */
  clientOrigins: (process.env.CLIENT_ORIGIN ?? "")
    .split(",")
    .map((origin) => origin.trim().replace(/\/+$/, ""))
    .filter(Boolean),
};
