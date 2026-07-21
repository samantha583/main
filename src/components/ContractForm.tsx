"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { SerializedContract } from "@/lib/types";

type Props = {
  mode: "create" | "edit";
  contract?: SerializedContract;
};

function toDateInputValue(iso: string | null | undefined): string {
  if (!iso) return "";
  return iso.slice(0, 10);
}

export default function ContractForm({ mode, contract }: Props) {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [aiNotice, setAiNotice] = useState<string | null>(null);

  const [title, setTitle] = useState(contract?.title ?? "");
  const [counterparty, setCounterparty] = useState(contract?.counterparty ?? "");
  const [category, setCategory] = useState(contract?.category ?? "");
  const [tags, setTags] = useState(contract?.tags ?? "");
  const [status, setStatus] = useState(contract?.status ?? "active");
  const [startDate, setStartDate] = useState(toDateInputValue(contract?.startDate));
  const [endDate, setEndDate] = useState(toDateInputValue(contract?.endDate));
  const [renewalDate, setRenewalDate] = useState(toDateInputValue(contract?.renewalDate));
  const [noticeDays, setNoticeDays] = useState(contract?.noticeDays?.toString() ?? "");
  const [autoRenew, setAutoRenew] = useState(contract?.autoRenew ?? false);
  const [value, setValue] = useState(contract?.value?.toString() ?? "");
  const [currency, setCurrency] = useState(contract?.currency ?? "USD");
  const [notes, setNotes] = useState(contract?.notes ?? "");
  const [extractedText, setExtractedText] = useState(contract?.extractedText ?? "");
  const [aiExtracted, setAiExtracted] = useState(contract?.aiExtracted ?? false);

  async function handleFileChange(selected: File | null) {
    setFile(selected);
    if (!selected) return;

    if (!title) {
      setTitle(selected.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " "));
    }

    setAnalyzing(true);
    setAiNotice(null);
    try {
      const formData = new FormData();
      formData.append("file", selected);
      const res = await fetch("/api/extract", { method: "POST", body: formData });
      if (!res.ok) throw new Error("Extraction failed");
      const data = await res.json();
      const s = data.suggestions ?? {};
      setExtractedText(data.extractedText ?? "");

      if (s.title && !title) setTitle(s.title);
      if (s.counterparty) setCounterparty(s.counterparty);
      if (s.category) setCategory(s.category);
      if (s.tags) setTags(s.tags);
      if (s.startDate) setStartDate(s.startDate);
      if (s.endDate) setEndDate(s.endDate);
      if (s.renewalDate) setRenewalDate(s.renewalDate);
      if (s.noticeDays) setNoticeDays(String(s.noticeDays));
      if (typeof s.autoRenew === "boolean") setAutoRenew(s.autoRenew);
      if (s.value) setValue(String(s.value));
      if (s.currency) setCurrency(s.currency);
      setAiExtracted(Boolean(s.usedAi));

      setAiNotice(
        s.usedAi
          ? "AI pre-filled the fields below from your document. Please review before saving."
          : "Couldn't confidently detect key terms — please fill in the fields manually.",
      );
    } catch {
      setAiNotice("Couldn't analyze the file automatically. You can still fill in the fields manually.");
    } finally {
      setAnalyzing(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!title.trim()) {
      setError("Title is required.");
      return;
    }

    const formData = new FormData();
    formData.append("title", title.trim());
    formData.append("counterparty", counterparty);
    formData.append("category", category);
    formData.append("tags", tags);
    formData.append("status", status);
    formData.append("startDate", startDate);
    formData.append("endDate", endDate);
    formData.append("renewalDate", renewalDate);
    formData.append("noticeDays", noticeDays);
    formData.append("autoRenew", autoRenew ? "true" : "false");
    formData.append("value", value);
    formData.append("currency", currency);
    formData.append("notes", notes);
    formData.append("extractedText", extractedText);
    formData.append("aiExtracted", aiExtracted ? "true" : "false");
    if (file) formData.append("file", file);

    setSubmitting(true);
    try {
      const url = mode === "create" ? "/api/contracts" : `/api/contracts/${contract!.id}`;
      const method = mode === "create" ? "POST" : "PATCH";
      const res = await fetch(url, { method, body: formData });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "Something went wrong");
      }
      const data = await res.json();
      router.push(`/contracts/${data.contract.id}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  const inputClass =
    "w-full rounded-md border border-black/10 dark:border-white/15 bg-transparent px-3 py-2 text-sm outline-none focus:border-blue-500";
  const labelClass = "text-sm font-medium mb-1 block";

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6 max-w-2xl">
      <div>
        <label className={labelClass} htmlFor="file">
          Contract document {mode === "create" ? "" : "(replace)"}
        </label>
        <input
          id="file"
          type="file"
          accept=".pdf,.docx,.txt,.md"
          onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
          className="block w-full text-sm file:mr-4 file:rounded-md file:border-0 file:bg-blue-600 file:px-4 file:py-2 file:text-white file:text-sm hover:file:bg-blue-700"
        />
        {contract?.fileName && !file && (
          <p className="text-xs text-black/50 dark:text-white/50 mt-1">Current file: {contract.fileName}</p>
        )}
        {analyzing && (
          <p className="text-sm text-blue-600 mt-2 flex items-center gap-2">
            <span className="animate-spin h-3.5 w-3.5 border-2 border-blue-600 border-t-transparent rounded-full" />
            Analyzing document with AI to pre-fill key terms…
          </p>
        )}
        {aiNotice && !analyzing && <p className="text-sm text-black/60 dark:text-white/60 mt-2">{aiNotice}</p>}
      </div>

      <div>
        <label className={labelClass} htmlFor="title">
          Title *
        </label>
        <input id="title" className={inputClass} value={title} onChange={(e) => setTitle(e.target.value)} required />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={labelClass} htmlFor="counterparty">
            Counterparty
          </label>
          <input
            id="counterparty"
            className={inputClass}
            value={counterparty}
            onChange={(e) => setCounterparty(e.target.value)}
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="category">
            Category
          </label>
          <input
            id="category"
            className={inputClass}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="e.g. Vendor, SaaS, Lease"
          />
        </div>
      </div>

      <div>
        <label className={labelClass} htmlFor="tags">
          Tags
        </label>
        <input
          id="tags"
          className={inputClass}
          value={tags}
          onChange={(e) => setTags(e.target.value)}
          placeholder="comma, separated, tags"
        />
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className={labelClass} htmlFor="startDate">
            Start date
          </label>
          <input
            id="startDate"
            type="date"
            className={inputClass}
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="endDate">
            End date
          </label>
          <input
            id="endDate"
            type="date"
            className={inputClass}
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="renewalDate">
            Renewal date
          </label>
          <input
            id="renewalDate"
            type="date"
            className={inputClass}
            value={renewalDate}
            onChange={(e) => setRenewalDate(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 items-end">
        <div>
          <label className={labelClass} htmlFor="noticeDays">
            Notice period (days before end date)
          </label>
          <input
            id="noticeDays"
            type="number"
            min={0}
            className={inputClass}
            value={noticeDays}
            onChange={(e) => setNoticeDays(e.target.value)}
          />
        </div>
        <label className="flex items-center gap-2 text-sm pb-2" htmlFor="autoRenew">
          <input
            id="autoRenew"
            type="checkbox"
            checked={autoRenew}
            onChange={(e) => setAutoRenew(e.target.checked)}
          />
          Auto-renews
        </label>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="col-span-2">
          <label className={labelClass} htmlFor="value">
            Value
          </label>
          <input
            id="value"
            type="number"
            step="0.01"
            className={inputClass}
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="currency">
            Currency
          </label>
          <input id="currency" className={inputClass} value={currency} onChange={(e) => setCurrency(e.target.value)} />
        </div>
      </div>

      <div>
        <label className={labelClass} htmlFor="status">
          Status
        </label>
        <select id="status" className={inputClass} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="active">Active</option>
          <option value="draft">Draft</option>
          <option value="expired">Expired</option>
          <option value="terminated">Terminated</option>
        </select>
      </div>

      <div>
        <label className={labelClass} htmlFor="notes">
          Notes
        </label>
        <textarea id="notes" className={inputClass} rows={4} value={notes} onChange={(e) => setNotes(e.target.value)} />
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={submitting || analyzing}
          className="rounded-md bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {submitting ? "Saving…" : mode === "create" ? "Save Contract" : "Save Changes"}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="rounded-md border border-black/10 dark:border-white/15 px-5 py-2 text-sm font-medium hover:bg-black/[0.03] dark:hover:bg-white/[0.05]"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
