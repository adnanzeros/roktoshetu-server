import { ObjectId } from "mongodb";
export const fail = (status, message) => { throw Object.assign(new Error(message), { status }); };
export const oid = (id) => (ObjectId.isValid(id) ? new ObjectId(id) : fail(400, "Invalid id"));
export const pick = (obj = {}, keys) => Object.fromEntries(keys.filter((k) => typeof obj[k] === "string" && obj[k].trim()).map((k) => [k, obj[k].trim()]));
export function limit(max, ms = 60000) {
  const hits = new Map();
  return (req, res, next) => {
    const now = Date.now(), list = (hits.get(req.ip) || []).filter((t) => now - t < ms);
    if (list.length >= max) return res.status(429).json({ message: "Too many requests. Wait a minute." });
    hits.set(req.ip, [...list, now]); next();
  };
}
