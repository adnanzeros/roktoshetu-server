import { requests } from "../../config/db.js";
import { fail, oid, pick } from "../../utils/http.js";
const fields = ["recipientName", "district", "upazila", "hospital", "address", "bloodGroup", "date", "time", "message"];
const statuses = ["pending", "inprogress", "done", "canceled"];
async function list(req, res, query) {
  if (statuses.includes(req.query.status)) query.status = req.query.status;
  const page = Math.max(1, parseInt(req.query.page) || 1), size = 8;
  const items = await requests.find(query).sort({ createdAt: -1 }).skip((page - 1) * size).limit(size).toArray();
  res.json({ items, pages: Math.ceil((await requests.countDocuments(query)) / size) });
}
export const mine = (req, res) => list(req, res, { requesterEmail: req.user.email });
export const all = (req, res) => list(req, res, {});
export const pending = async (req, res) =>
  res.json(await requests.find({ status: "pending" }, { projection: { requesterEmail: 0 } }).sort({ createdAt: -1 }).toArray());
export const one = async (req, res) => res.json((await requests.findOne({ _id: oid(req.params.id) })) || fail(404, "Request not found"));
export const create = async (req, res) => {
  if (req.user.status !== "active") fail(403, "Blocked users cannot create requests");
  const data = pick(req.body, fields);
  if (fields.some((f) => !data[f])) fail(400, "Fill in every field");
  const out = await requests.insertOne({ ...data, requesterName: req.user.name, requesterEmail: req.user.email, status: "pending", createdAt: new Date() });
  res.status(201).json(out);
};
const owned = (req) => ({ _id: oid(req.params.id), ...(req.user.role !== "admin" && { requesterEmail: req.user.email }) });
export const update = async (req, res) => {
  const data = pick(req.body, fields);
  if (!Object.keys(data).length) fail(400, "Nothing to update");
  const out = await requests.updateOne(owned(req), { $set: data });
  if (!out.matchedCount) fail(403, "You cannot edit this request");
  res.json({ ok: true });
};
export const remove = async (req, res) => {
  if (!(await requests.deleteOne(owned(req))).deletedCount) fail(403, "You cannot delete this request");
  res.json({ ok: true });
};
export const donate = async (req, res) => {
  if (req.user.status !== "active") fail(403, "Blocked users cannot donate");
  const out = await requests.updateOne({ _id: oid(req.params.id), status: "pending", requesterEmail: { $ne: req.user.email } },
    { $set: { status: "inprogress", donor: { name: req.user.name, email: req.user.email } } });
  if (!out.modifiedCount) fail(409, "This request is not open to you");
  res.json({ ok: true });
};
export const setStatus = async (req, res) => {
  const { status } = req.body, staff = ["admin", "volunteer"].includes(req.user.role);
  if (!statuses.includes(status)) fail(400, "Invalid status");
  if (!staff && !["done", "canceled"].includes(status)) fail(403, "Forbidden");
  const query = { _id: oid(req.params.id), ...(!staff && { requesterEmail: req.user.email, status: "inprogress" }) };
  if (!(await requests.updateOne(query, { $set: { status } })).matchedCount) fail(403, "Status cannot be changed");
  res.json({ ok: true });
};
