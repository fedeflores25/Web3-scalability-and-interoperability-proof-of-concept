"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Logo from "./logo";
import { useContract } from "@/context/ContractContext";
import { Wallet, Coins } from "lucide-react";

export default function Header() {
  const { cuenta, inicializarWeb3, getEthBalance, balanceFakeMatic } =
    useContract();
  const [ethBalance, setEthBalance] = useState<string>("0");
  const [maticBalance, setMaticBalance] = useState<string>("0");

  useEffect(() => {
    const fetchBalances = async () => {
      try {
        if (!cuenta) return;
        const [eth, matic] = await Promise.all([
          getEthBalance(),
          balanceFakeMatic(),
        ]);
        setEthBalance(Number(eth).toFixed(4));
        setMaticBalance(Number(matic).toFixed(2));
      } catch (err) {
        console.error("Error fetching balances:", err);
      }
    };
    fetchBalances();
  }, [cuenta, getEthBalance, balanceFakeMatic]);

  return (
    <header className="z-30 mt-2 w-full md:mt-5">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="relative flex h-14 items-center justify-between gap-3 rounded-2xl bg-gray-900/90 px-3">
          {/* Site branding */}
          <div className="flex flex-1 items-center">
            <Logo />
          </div>

          {/* Balances section */}
          {cuenta && (
            <div className="flex items-center gap-2">
              {/* ETH Balance */}
              <div className="group relative overflow-hidden rounded-lg bg-gray-800/50 border border-gray-700/50 px-3 py-1.5 hover:border-indigo-500/50 transition-all duration-300">
                <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/0 via-indigo-500/5 to-indigo-500/0 opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="relative flex items-center gap-2">
                  <Wallet className="w-3.5 h-3.5 text-indigo-400" />
                  <div className="flex flex-col">
                    <span className="text-[10px] text-indigo-200/50 leading-none">
                      ETH
                    </span>
                    <span className="text-sm font-semibold text-gray-200 leading-none mt-0.5">
                      {ethBalance}
                    </span>
                  </div>
                </div>
              </div>

              {/* MATIC Balance */}
              <div className="group relative overflow-hidden rounded-lg bg-gray-800/50 border border-gray-700/50 px-3 py-1.5 hover:border-indigo-500/50 transition-all duration-300">
                <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/0 via-indigo-500/5 to-indigo-500/0 opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="relative flex items-center gap-2">
                  <Coins className="w-3.5 h-3.5 text-indigo-400" />
                  <div className="flex flex-col">
                    <span className="text-[10px] text-indigo-200/50 leading-none">
                      MATIC
                    </span>
                    <span className="text-sm font-semibold text-gray-200 leading-none mt-0.5">
                      {maticBalance}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Sign in links */}
          <ul className="flex flex-1 items-center justify-end gap-3">
            {!cuenta ? (
              <li>
                <button
                  onClick={inicializarWeb3}
                  className="btn-sm bg-indigo-600 hover:bg-indigo-500 text-white"
                >
                  Connect Wallet
                </button>
              </li>
            ) : (
              <li className="text-xs text-gray-400 truncate max-w-[150px]">
                {cuenta.slice(0, 6)}...{cuenta.slice(-4)}
              </li>
            )}
          </ul>
        </div>
      </div>
    </header>
  );
}
