import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { serializeContract } from "@/lib/types";
import ContractForm from "@/components/ContractForm";

export default async function EditContractPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const contract = await prisma.contract.findUnique({ where: { id } });
  if (!contract) notFound();

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">Edit Contract</h1>
      <ContractForm mode="edit" contract={serializeContract(contract)} />
    </div>
  );
}
