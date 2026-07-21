"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function DeleteContractButton({ id, title }: { id: string; title: string }) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    if (!confirm(`Delete "${title}"? This will also remove the uploaded file. This cannot be undone.`)) {
      return;
    }
    setDeleting(true);
    const res = await fetch(`/api/contracts/${id}`, { method: "DELETE" });
    if (res.ok) {
      router.push("/contracts");
      router.refresh();
    } else {
      setDeleting(false);
      alert("Failed to delete contract.");
    }
  }

  return (
    <button
      onClick={handleDelete}
      disabled={deleting}
      className="rounded-md border border-red-300 text-red-700 dark:border-red-800 dark:text-red-400 px-4 py-2 text-sm font-medium hover:bg-red-50 dark:hover:bg-red-950 disabled:opacity-50"
    >
      {deleting ? "Deleting…" : "Delete"}
    </button>
  );
}
