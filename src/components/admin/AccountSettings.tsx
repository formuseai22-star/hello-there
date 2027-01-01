import { useState } from "react";
import { accountChangeSchema } from "@/store/admin-account";
import { Field, useAdminText } from "./AdminEditors";
import { useAdminStore } from "./AdminStoreProvider";

export function AccountSettings({
  username,
  onSave,
}: {
  username: string;
  onSave: (input: {
    username: string;
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
  }) => Promise<void>;
}) {
  const tx = useAdminText();
  const { mode } = useAdminStore();
  const [name, setName] = useState(username);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <form
      className="admin-panel grid gap-5"
      onSubmit={async (event) => {
        event.preventDefault();
        const input = { username: name, currentPassword, newPassword, confirmPassword };
        if (!accountChangeSchema.safeParse(input).success) {
          setError(
            tx(
              "Use a username of 3–40 letters, numbers, _ or -. Passwords must match and contain at least 12 characters.",
              "ইউজারনেমে ৩–৪০ অক্ষর, সংখ্যা, _ বা - দিন। নতুন পাসওয়ার্ড দুটি একই এবং অন্তত ১২ অক্ষরের হতে হবে।",
            ),
          );
          return;
        }
        setBusy(true);
        setError("");
        try {
          await onSave(input);
        } catch {
          setError(
            tx(
              "Could not update login. Check your current password; the username may already be taken. Try again.",
              "লগইন আপডেট হয়নি। বর্তমান পাসওয়ার্ড যাচাই করুন; ইউজারনেম অন্য কেউ ব্যবহার করতে পারে। আবার চেষ্টা করুন।",
            ),
          );
        } finally {
          setBusy(false);
        }
      }}
    >
      <h2 className="text-xl font-semibold">{tx("Login settings", "লগইন সেটিংস")}</h2>
      <p className="text-sm text-muted-foreground">
        {mode === "cloud"
          ? tx(
              "Change your own username and password. You will be signed out after saving. Keep the new details safe: email recovery is unavailable.",
              "নিজের ইউজারনেম ও পাসওয়ার্ড পরিবর্তন করুন। সংরক্ষণের পর সাইন আউট হবে। নতুন তথ্য নিরাপদে রাখুন: ইমেইল দিয়ে পুনরুদ্ধার নেই।",
            )
          : tx(
              "Changes affect this browser’s local demo only, not online Admin. Saving locks the panel. Reset Demo Data does not reset your login.",
              "পরিবর্তন শুধু এই ব্রাউজারের লোকাল ডেমোর জন্য, অনলাইন অ্যাডমিনের নয়। সংরক্ষণ করলে প্যানেল লক হবে। ডেমো ডেটা রিসেট করলে লগইন বদলাবে না।",
            )}
      </p>
      <fieldset disabled={busy} className="grid min-w-0 gap-5">
        <Field label={tx("Username", "ইউজারনেম")} value={name} onChange={setName} required />
        <Field
          label={tx("Current password", "বর্তমান পাসওয়ার্ড")}
          type="password"
          value={currentPassword}
          onChange={setCurrentPassword}
          required
        />
        <Field
          label={tx("New password", "নতুন পাসওয়ার্ড")}
          type="password"
          value={newPassword}
          onChange={setNewPassword}
          required
        />
        <Field
          label={tx("Confirm new password", "নতুন পাসওয়ার্ড নিশ্চিত করুন")}
          type="password"
          value={confirmPassword}
          onChange={setConfirmPassword}
          required
        />
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <button className="shop-button justify-center" type="submit">
          {busy
            ? tx("Saving…", "সংরক্ষণ হচ্ছে…")
            : tx("Save login settings", "লগইন সেটিংস সংরক্ষণ করুন")}
        </button>
      </fieldset>
    </form>
  );
}
