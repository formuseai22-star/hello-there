import { beforeEach, describe, expect, it } from "vitest";
import { accountChangeSchema, changeLocalAdmin, verifyLocalAdmin } from "@/store/admin-account";
import { usernameEmail } from "@/store/username";

describe("Admin login rules", () => {
  beforeEach(() => window.localStorage.clear());
  it("keeps admin / 1234 as the first-use local demo gate only", async () => {
    expect(await verifyLocalAdmin("ADMIN", "1234")).toBe(true);
    expect(await verifyLocalAdmin("other", "1234")).toBe(false);
    expect(await verifyLocalAdmin("admin", "wrong")).toBe(false);
  });
  it("requires 12 characters and matching new passwords", () => {
    const valid = {
      username: "owner",
      currentPassword: "1234",
      newPassword: "example-test-only",
      confirmPassword: "example-test-only",
    };
    expect(accountChangeSchema.safeParse(valid).success).toBe(true);
    expect(
      accountChangeSchema.safeParse({ ...valid, newPassword: "1234", confirmPassword: "1234" })
        .success,
    ).toBe(false);
    expect(accountChangeSchema.safeParse({ ...valid, confirmPassword: "different" }).success).toBe(
      false,
    );
  });
  it("persists changed local credentials, rejects the old login and checks the current password", async () => {
    const valid = {
      username: "owner",
      currentPassword: "1234",
      newPassword: "example-test-only",
      confirmPassword: "example-test-only",
    };
    await expect(changeLocalAdmin({ ...valid, currentPassword: "wrong" })).rejects.toThrow();
    expect(await verifyLocalAdmin("admin", "1234")).toBe(true);
    await changeLocalAdmin(valid);
    expect(await verifyLocalAdmin("owner", valid.newPassword)).toBe(true);
    expect(await verifyLocalAdmin("admin", "1234")).toBe(false);
    expect(window.localStorage.getItem("bankokmart:demo-account:v1")).not.toContain(
      valid.newPassword,
    );
  });
  it("normalizes username-only account identifiers", () => {
    expect(usernameEmail(" Owner_1 ")).toBe("owner_1@bankokmart.app.local");
    expect(() => usernameEmail("../unsafe")).toThrow();
  });
});
