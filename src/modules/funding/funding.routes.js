import { Router } from "express";
import Stripe from "stripe";
import { env } from "../../config/env.js";
import { fundings } from "../../config/db.js";
import { auth } from "../../middleware/auth.js";
import { fail } from "../../utils/http.js";
const r = Router();
const stripe = () => (env.STRIPE_SECRET_KEY ? new Stripe(env.STRIPE_SECRET_KEY) : fail(503, "Payment is not configured"));
r.get("/", auth, async (req, res) => res.json(await fundings.find().sort({ createdAt: -1 }).toArray()));
r.post("/checkout", auth, async (req, res) => {
  const amount = Math.round(Number(req.body.amount));
  if (!(amount >= 100 && amount <= 500000)) fail(400, "Enter an amount from 100 to 500000 BDT");
  const session = await stripe().checkout.sessions.create({
    mode: "payment", customer_email: req.user.email, metadata: { userId: String(req.user._id) },
    line_items: [{ quantity: 1, price_data: { currency: "bdt", unit_amount: amount * 100, product_data: { name: "RoktoSetu fund" } } }],
    success_url: `${env.CLIENT_URL}/funding?session_id={CHECKOUT_SESSION_ID}`, cancel_url: `${env.CLIENT_URL}/funding`,
  });
  res.json({ url: session.url });
});
r.post("/confirm", auth, async (req, res) => {
  const s = await stripe().checkout.sessions.retrieve(String(req.body.sessionId));
  if (s.payment_status !== "paid" || s.metadata.userId !== String(req.user._id)) fail(400, "Payment not verified");
  await fundings.updateOne({ _id: s.id }, { $setOnInsert: { name: req.user.name, amount: s.amount_total / 100, createdAt: new Date() } }, { upsert: true });
  res.json({ ok: true });
});
export default r;
