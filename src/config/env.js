import "dotenv/config";
export const env = { ...process.env, CLIENT_URL: (process.env.RENDER ? "https://roktoshetu-sigma.vercel.app" : process.env.CLIENT_URL || "http://localhost:3000").replace(/\/$/, "") };
