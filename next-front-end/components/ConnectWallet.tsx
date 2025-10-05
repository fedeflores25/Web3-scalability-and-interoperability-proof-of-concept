"use client";
import type React from "react";
import { useContract } from "@/context/ContractContext";
import { Wallet, Shield, ArrowRight, Zap } from "lucide-react";
import { useRouter } from "next/navigation";
import Spotlight from "./Spotlight";

const ConnectWallet: React.FC = () => {
  const { cuenta, inicializarWeb3, error } = useContract();

  const handleConnect = async () => {
    await inicializarWeb3();
  };

  if (cuenta) {
    return null;
  }

  return (
    <div className="mx-auto max-w-2xl">
      <Spotlight className="group">
        <div className="relative h-full overflow-hidden rounded-2xl bg-gray-800 p-px before:pointer-events-none before:absolute before:-left-40 before:-top-40 before:z-10 before:h-80 before:w-80 before:translate-x-[var(--mouse-x)] before:translate-y-[var(--mouse-y)] before:rounded-full before:bg-indigo-500/80 before:opacity-0 before:blur-3xl before:transition-opacity before:duration-500 after:pointer-events-none after:absolute after:-left-48 after:-top-48 after:z-30 after:h-64 after:w-64 after:translate-x-[var(--mouse-x)] after:translate-y-[var(--mouse-y)] after:rounded-full after:bg-indigo-500 after:opacity-0 after:blur-3xl after:transition-opacity after:duration-500 hover:after:opacity-20 group-hover:before:opacity-100">
          <div className="relative z-20 h-full overflow-hidden rounded-[inherit] bg-gray-950 p-8 after:absolute after:inset-0 after:bg-linear-to-br after:from-gray-900/50 after:via-gray-800/25 after:to-gray-900/50">
            <div className="relative z-10 space-y-8 text-center">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-linear-to-br from-indigo-500/20 to-indigo-600/20 ring-1 ring-indigo-500/30">
                <Wallet className="h-10 w-10 text-indigo-400" />
              </div>

              <div className="space-y-3">
                <h2 className="animate-[gradient_6s_linear_infinite] bg-[linear-gradient(to_right,var(--color-gray-200),var(--color-indigo-200),var(--color-gray-50),var(--color-indigo-300),var(--color-gray-200))] bg-[length:200%_auto] bg-clip-text font-nacelle text-3xl font-semibold text-transparent md:text-4xl">
                  Conectar Wallet
                </h2>
                <p className="text-lg text-indigo-200/65">
                  Conecta tu wallet para acceder a todas las funcionalidades de
                  la aplicación
                </p>
              </div>

              <button
                onClick={handleConnect}
                className="group/btn mx-auto flex w-full items-center justify-center gap-2 rounded-lg bg-linear-to-t from-indigo-600 to-indigo-500 bg-[length:100%_100%] bg-[bottom] px-6 py-4 text-base font-semibold text-white shadow-[inset_0px_1px_0px_0px_theme(colors.white/16%)] transition-all hover:bg-[length:100%_150%] sm:w-auto"
              >
                <Wallet className="h-5 w-5" />
                <span>Conectar Wallet</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover/btn:translate-x-0.5" />
              </button>

              {error && (
                <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-left">
                  <p className="text-sm text-red-200">{error}</p>
                </div>
              )}

              <div className="grid gap-4 pt-4 sm:grid-cols-2">
                <div className="flex items-center gap-3 rounded-lg bg-gray-800/40 p-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-500/10">
                    <Shield className="h-4 w-4 text-indigo-400" />
                  </div>
                  <div className="text-left">
                    <p className="text-xs font-medium text-gray-200">
                      Conexión Segura
                    </p>
                    <p className="text-xs text-indigo-200/65">
                      Encriptación total
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 rounded-lg bg-gray-800/40 p-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-500/10">
                    <Zap className="h-4 w-4 text-indigo-400" />
                  </div>
                  <div className="text-left">
                    <p className="text-xs font-medium text-gray-200">
                      Acceso Instantáneo
                    </p>
                    <p className="text-xs text-indigo-200/65">
                      Sin intermediarios
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Spotlight>
    </div>
  );
};

export default ConnectWallet;

export const ConnectWalletContainer = () => {
  const { cuenta } = useContract();
  const router = useRouter();

  return (
    <div className="min-h-screen bg-gray-950">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="space-y-12 text-center">
          <div className="space-y-6">
            <h1 className="animate-[gradient_6s_linear_infinite] bg-[linear-gradient(to_right,var(--color-gray-200),var(--color-indigo-200),var(--color-gray-50),var(--color-indigo-300),var(--color-gray-200))] bg-[length:200%_auto] bg-clip-text font-nacelle text-4xl font-semibold text-transparent md:text-6xl">
              Interactúa con{" "}
              <span className="bg-linear-to-r from-indigo-500 to-indigo-200 bg-clip-text text-transparent">
                Smart Contracts
              </span>
            </h1>
            <p className="mx-auto max-w-3xl text-xl text-indigo-200/65">
              Una plataforma segura y moderna para gestionar tus interacciones
              con contratos inteligentes en la blockchain de Ethereum.
            </p>
          </div>

          <div className="space-y-6">
            {!cuenta ? (
              <ConnectWallet />
            ) : (
              <div className="space-y-6">
                <div className="inline-flex items-center gap-2 rounded-full bg-green-500/10 px-4 py-2 ring-1 ring-green-500/20">
                  <div className="h-2 w-2 animate-pulse rounded-full bg-green-500"></div>
                  <span className="text-sm font-medium text-green-400">
                    Wallet Conectado
                  </span>
                </div>

                <button
                  onClick={() => router.replace("/dashboard")}
                  className="group/btn inline-flex items-center gap-2 rounded-lg bg-linear-to-t from-indigo-600 to-indigo-500 bg-[length:100%_100%] bg-[bottom] px-8 py-4 text-base font-semibold text-white shadow-[inset_0px_1px_0px_0px_theme(colors.white/16%)] transition-all hover:bg-[length:100%_150%]"
                >
                  <span>Ir al Dashboard</span>
                  <ArrowRight className="h-5 w-5 transition-transform group-hover/btn:translate-x-0.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
