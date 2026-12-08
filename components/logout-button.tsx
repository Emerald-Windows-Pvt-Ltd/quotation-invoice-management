"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { IconLogout } from "./icons";

export function LogoutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function handleLogout() {
    setBusy(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={busy}
      className="btn-ghost btn-sm"
      title="Sign out of the demo staff session"
    >
      <IconLogout className="h-3.5 w-3.5" />
      {busy ? "Signing out..." : "Sign out"}
    </button>
  );
}
