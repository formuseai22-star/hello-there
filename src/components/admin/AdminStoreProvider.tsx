import { createContext, useContext, type ReactNode } from "react";

import type { Lang, LText, StoreData } from "@/store/types";

export interface AdminStoreValue {
  mode: "local" | "cloud";
  data: StoreData;
  lang: Lang;
  lt: (text: LText) => string;
  update: (fn: (data: StoreData) => StoreData) => void;
  saving: boolean;
  saveError: string | null;
}

const AdminStoreContext = createContext<AdminStoreValue | null>(null);

export function AdminStoreProvider({
  value,
  children,
}: {
  value: AdminStoreValue;
  children: ReactNode;
}) {
  return <AdminStoreContext.Provider value={value}>{children}</AdminStoreContext.Provider>;
}

export function useAdminStore(): AdminStoreValue {
  const context = useContext(AdminStoreContext);
  if (!context) throw new Error("useAdminStore must be used inside AdminStoreProvider");
  return context;
}
