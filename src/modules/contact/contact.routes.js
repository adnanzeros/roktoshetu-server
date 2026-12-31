import { Router } from "express";
import { contacts } from "../../config/db.js";
import { fail, limit, pick } from "../../utils/http.js";
const r = Router();
r.post("/", limit(5), async (req, res) => {
  const data = pick(req.body, ["name", "email", "message"]);
  if (!data.name || !data.email || !data.message) fail(400, "Fill in every field");
  await contacts.insertOne({ ...data, createdAt: new Date() });
  res.status(201).json({ ok: true });
});
export default r;
