import { Router } from "express";
import { env } from "../../config/env.js";
import { users, requests } from "../../config/db.js";
import { fail, limit } from "../../utils/http.js";

const r = Router();
const groups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
// number only if the donor agreed, otherwise email
const contact = ({ sharePhone, phone, ...d }) => (sharePhone === "yes" && phone ? { ...d, phone } : d);

const prompt = (data) => `You are Mr. Zeros, the friendly blood donation assistant of RoktoSetu (Bangladesh).
Reply in the user's style: English, Bangla script or Banglish. Keep it short and easy.
Knowledge (general guidance):
- Donor: usually age 18-60, weight about 50 kg or more, healthy, haemoglobin about 12.5 g/dL or more.
- Gap between whole blood donations: about 3 months for men, 4 for women.
- Wait if fever, infection, on antibiotics, pregnant, breastfeeding, recent surgery or tattoo.
- Before: sleep well, eat a meal, drink water, carry ID. Process: screening, about 10 minutes of drawing, rest.
- After: rest 10-15 minutes, drink fluids, no heavy lifting that day; if dizzy, lie down with legs up.
- O- red cells can go to every group; AB+ can receive from every group.
- Site: register to donate or to post a request; searching donors needs no login.
- Emergency in Bangladesh: 999. Health helpline: 16263.
Live site data: ${data}
Never invent donors or phone numbers. Advise a doctor for personal medical questions. Decline unrelated topics.
Return only JSON: {"findDonor":boolean,"bloodGroup":string|null,"district":string|null,"upazila":string|null,"reply":string,"none":string}
findDonor is true when the user wants a donor or contact number. bloodGroup is one of ${groups.join(", ")}.
district and upazila are English names, taken from this message or earlier ones. If findDonor is true and the blood group or the area is missing, ask for it in reply.
none = no matching donor found. Login is not needed to get donors.`;

r.post("/", limit(10), async (req, res) => {
  const message = String(req.body.message || "").trim().slice(0, 500);
  if (!message) fail(400, "Write a question");
  const history = (Array.isArray(req.body.history) ? req.body.history : []).slice(-6)
    .map((m) => ({ role: m.me ? "user" : "model", parts: [{ text: String(m.text || "").slice(0, 500) }] }));
  const [donorCount, districts, pending] = await Promise.all([
    users.countDocuments({ role: "donor", status: "active" }),
    users.distinct("district", { role: "donor" }),
    requests.find({ status: "pending" }, { projection: { _id: 0, bloodGroup: 1, district: 1, upazila: 1, hospital: 1, date: 1 } }).sort({ createdAt: -1 }).limit(8).toArray(),
  ]);

  let ai;
  try {
    const out = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${env.GEMINI_MODEL || "gemini-3.5-flash-lite"}:generateContent`, {
      method: "POST", signal: AbortSignal.timeout(9000),
      headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY || "" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: prompt(JSON.stringify({ donorCount, donorDistricts: districts, pending })) }] },
        contents: [...history, { role: "user", parts: [{ text: message }] }],
        generationConfig: { responseMimeType: "application/json" },
      }),
    });
    ai = JSON.parse((await out.json()).candidates[0].content.parts.map((p) => p.text || "").join(""));
  } catch (e) {
    console.error("Gemini:", e.message);
    const g = message.toUpperCase().match(/(?<![A-Z])(AB|A|B|O)[+-]/)?.[0];
    if (!g) fail(502, "Mr. Zeros is unavailable right now. For emergencies call 999.");
    ai = { findDonor: true, bloodGroup: g, reply: `${g} donors:`, none: `No ${g} donor found.` };
  }
  if (!ai.findDonor || !groups.includes(ai.bloodGroup)) return res.json({ reply: ai.reply });

  const base = { role: "donor", status: "active", bloodGroup: ai.bloodGroup };
  const exact = (v) => ({ $regex: `^${String(v).replace(/[^\p{L}\p{M} '-]/gu, "")}$`, $options: "i" });
  const area = { ...(ai.district && { district: exact(ai.district) }), ...(ai.upazila && { upazila: exact(ai.upazila) }) };
  if (!Object.keys(area).length && history.length === 0) return res.json({ reply: `${ai.bloodGroup} rokto kon jela ba upazila te lagbe?` });
  const find = (where) => users.find({ ...base, ...where }, { projection: { _id: 0, name: 1, bloodGroup: 1, district: 1, upazila: 1, phone: 1, email: 1, sharePhone: 1 } }).map(contact).limit(5).toArray();
  let donors = await find(area);
  // nobody in the upazila: widen to the district
  if (!donors.length && area.upazila && area.district) donors = await find({ district: area.district });
  res.json(donors.length ? { reply: ai.reply, donors } : { reply: ai.none });
});

r.get("/donors", limit(30), async (req, res) => {
  const { bloodGroup, district, upazila } = req.query;
  if (!groups.includes(bloodGroup) || typeof district !== "string" || !district) fail(400, "Select a blood group and district");
  const base = { role: "donor", status: "active", bloodGroup, district };
  const find = async (q) => (await users.find(q, { projection: { _id: 0, name: 1, bloodGroup: 1, district: 1, upazila: 1, phone: 1, email: 1, sharePhone: 1 } }).limit(10).toArray())
    .map(({ sharePhone, phone, ...d }) => (sharePhone === "yes" && phone ? { ...d, phone } : d));
  let donors = await find(typeof upazila === "string" && upazila ? { ...base, upazila } : base);
  const widened = !donors.length && Boolean(upazila);
  if (widened) donors = await find(base);
  res.json({ donors, widened });
});

export default r;
