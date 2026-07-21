import ContractForm from "@/components/ContractForm";

export default function NewContractPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">New Contract</h1>
        <p className="text-sm text-black/60 dark:text-white/60 mt-1">
          Upload a document and let AI pre-fill the key terms, or enter everything manually.
        </p>
      </div>
      <ContractForm mode="create" />
    </div>
  );
}
