import "dotenv/config";
export const env = { ...process.env, CLIENT_URL: (process.env.CLIENT_URL || "http://localhost:3000").replace(/\/$/, "") };
