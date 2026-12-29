import { z } from "zod";

export const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9_-]{3,40}$/);
export const adminPasswordSchema = z.string().min(12).max(128);

// A deterministic internal auth identifier; never a real inbox or email lookup.
export function usernameEmail(username: string): string {
  return `${usernameSchema.parse(username)}@bankokmart.app.local`;
}
