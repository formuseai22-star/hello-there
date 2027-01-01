import { z } from "zod";
import { adminPasswordSchema, usernameSchema } from "./username";

export const accountChangeSchema = z
  .object({
    username: usernameSchema,
    currentPassword: z.string().min(1).max(128),
    newPassword: adminPasswordSchema,
    confirmPassword: z.string(),
  })
  .refine((value) => value.newPassword === value.confirmPassword, { path: ["confirmPassword"] });

const localAccountSchema = z.object({
  username: usernameSchema,
  salt: z.string(),
  hash: z.string(),
});
const KEY = "bankokmart:demo-account:v1";

async function passwordHash(password: string, salt: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: new TextEncoder().encode(salt), iterations: 100000, hash: "SHA-256" },
    key,
    256,
  );
  return Array.from(new Uint8Array(bits), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function localAccount() {
  const raw = window.localStorage.getItem(KEY);
  return raw ? localAccountSchema.parse(JSON.parse(raw)) : null;
}

export function localAdminUsername(): string {
  return localAccount()?.username ?? "admin";
}

/** Browser-local prototype only: this never authorizes Cloud access. */
export async function verifyLocalAdmin(username: string, password: string): Promise<boolean> {
  const parsed = usernameSchema.safeParse(username);
  if (!parsed.success) return false;
  const saved = localAccount();
  if (!saved) return parsed.data === "admin" && password === "1234";
  return (
    parsed.data === saved.username && (await passwordHash(password, saved.salt)) === saved.hash
  );
}

export async function changeLocalAdmin(input: unknown): Promise<void> {
  const data = accountChangeSchema.parse(input);
  if (!(await verifyLocalAdmin(localAdminUsername(), data.currentPassword)))
    throw new Error("Current password is incorrect");
  const salt = Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
  const hash = await passwordHash(data.newPassword, salt);
  window.localStorage.setItem(KEY, JSON.stringify({ username: data.username, salt, hash }));
}
