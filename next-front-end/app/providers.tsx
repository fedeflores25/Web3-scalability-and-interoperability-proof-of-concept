"use client";

import { ContractProvider } from "@/context/ContractContext";

export default function Providers({ children }: { children: React.ReactNode }) {
  return <ContractProvider>{children}</ContractProvider>;
}
