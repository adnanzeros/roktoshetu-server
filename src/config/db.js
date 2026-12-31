import { MongoClient } from "mongodb";
import { env } from "./env.js";
const db = new MongoClient(env.MONGODB_URI).db("roktosetu");
export const users = db.collection("user");
export const requests = db.collection("requests");
export const fundings = db.collection("fundings");
export const contacts = db.collection("contacts");
