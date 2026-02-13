import bcrypt from "bcrypt";
import { createHash } from "crypto";

export async function hashPassword(raw: string) {
  return bcrypt.hash(raw, 10);
}

export async function verifyPassword(raw: string, hash: string) {
  return bcrypt.compare(raw, hash);
}

export function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}
