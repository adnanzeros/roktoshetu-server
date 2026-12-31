import { users, requests } from "../../config/db.js";
import { fail, oid, pick } from "../../utils/http.js";
const safe = { name: 1, email: 1, image: 1, bloodGroup: 1, district: 1, upazila: 1 };
export const search = async (req, res) =>
  res.json(await users.find({ role: "donor", status: "active", ...pick(req.query, ["bloodGroup", "district", "upazila"]) }, { projection: safe }).toArray());
export const me = (req, res) => res.json(req.user);
export const updateMe = async (req, res) => {
  const set = pick(req.body, ["name", "image", "bloodGroup", "district", "upazila", "phone", "sharePhone"]);
  if (Object.keys(set).length) await users.updateOne({ _id: req.user._id }, { $set: set });
  res.json({ ok: true });
};
export const stats = async (req, res) =>
  res.json({ donors: await users.countDocuments({ role: "donor" }), requests: await requests.countDocuments() });
export const all = async (req, res) => res.json(await users.find(pick(req.query, ["status"])).toArray());
export const manage = async (req, res) => {
  const { role, status } = req.body, set = {};
  if (["admin", "donor", "volunteer"].includes(role)) set.role = role;
  if (["active", "blocked"].includes(status)) set.status = status;
  if (!Object.keys(set).length) fail(400, "Nothing to update");
  if (String(req.user._id) === req.params.id) fail(400, "You cannot change your own account");
  await users.updateOne({ _id: oid(req.params.id) }, { $set: set });
  res.json({ ok: true });
};
