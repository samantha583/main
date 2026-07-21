import type { Contract } from "@/generated/prisma/client";

export type SerializedContract = {
  [K in keyof Contract]: Contract[K] extends Date | null
    ? string | null
    : Contract[K] extends Date
      ? string
      : Contract[K];
};

export function serializeContract(contract: Contract): SerializedContract {
  return {
    ...contract,
    startDate: contract.startDate?.toISOString() ?? null,
    endDate: contract.endDate?.toISOString() ?? null,
    renewalDate: contract.renewalDate?.toISOString() ?? null,
    createdAt: contract.createdAt.toISOString(),
    updatedAt: contract.updatedAt.toISOString(),
  };
}
