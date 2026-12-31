import { createRemoteJWKSet, jwtVerify } from "jose";
import { env } from "../config/env.js";
import { users } from "../config/db.js";
import { fail, oid } from "../utils/http.js";
const jwks = createRemoteJWKSet(new URL(`${env.CLIENT_URL}/api/auth/jwks`));
export async function auth(req, res, next) {
  let payload;
  try {
    ({ payload } = await jwtVerify(req.headers.authorization?.split(" ")[1], jwks, { issuer: env.CLIENT_URL }));
  } catch { fail(401, "Unauthorized"); }
  req.user = await users.findOne({ _id: oid(payload.sub) });
  if (!req.user) fail(401, "Unauthorized");
  next();
}
export const allow = (...roles) => (req, res, next) => (roles.includes(req.user.role) ? next() : fail(403, "Forbidden"));
