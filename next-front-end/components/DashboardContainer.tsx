"use client";
import type React from "react";

import { useContract } from "../context/ContractContext";
import { Shield, AlertTriangle, Activity, ArrowRight } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "./ui/card";
import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

const DashboardContainer: React.FC = () => {
  const { cuenta } = useContract();
  const router = useRouter();
  useEffect(() => {
    if (!cuenta) router.replace("/signin");
  }, [cuenta]);

  if (!cuenta) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-gray-950">
        <Card className="max-w-md mx-auto bg-gray-900 border-gray-800">
          <CardContent className="pt-6">
            <div className="text-center space-y-4">
              <div className="mx-auto w-16 h-16 bg-indigo-500/10 rounded-full flex items-center justify-center">
                <AlertTriangle className="w-8 h-8 text-indigo-400" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-semibold text-gray-200">
                  Acceso Restringido
                </h3>
                <p className="text-indigo-200/65">
                  Por favor conecta tu wallet para acceder al dashboard y todas
                  las funcionalidades de la aplicación.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="w-full mx-auto px-4 sm:px-6 lg:px-32 py-12 bg-gray-950 min-h-screen">
      {/* Header Section */}
      <div className="mb-12">
        <h1 className="text-5xl font-bold bg-gradient-to-r from-gray-200 via-indigo-200 to-gray-200 bg-clip-text text-transparent mb-3 animate-gradient bg-[length:200%_auto]">
          Dashboard
        </h1>
        <p className="text-indigo-200/65 text-lg">
          Gestiona tus interacciones con smart contracts de forma segura
        </p>
      </div>

      {/* Main Grid Layout - 2 column responsive */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Left Column - Connection Status (Larger Card) */}
        <Card className="lg:col-span-2 bg-gray-900 border-gray-800 hover:border-indigo-500/50 transition-all duration-300 group">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-gray-200 flex items-center gap-3">
              <div className="w-10 h-10 bg-indigo-500/10 rounded-lg flex items-center justify-center group-hover:bg-indigo-500/20 transition-colors">
                <Activity className="w-5 h-5 text-indigo-400" />
              </div>
              Estado de Conexión
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-gray-800/50 rounded-lg border border-gray-700/50">
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 bg-green-400 rounded-full animate-pulse shadow-lg shadow-green-400/50"></div>
                <div>
                  <span className="text-xl font-semibold text-gray-200 block">
                    Conectado
                  </span>
                  <span className="text-xs text-indigo-200/65">
                    Wallet activa
                  </span>
                </div>
              </div>
              <Shield className="w-6 h-6 text-indigo-400/50" />
            </div>
            <div className="p-4 bg-gray-800/30 rounded-lg border border-gray-700/30">
              <p className="text-xs text-indigo-200/65 mb-1">
                Dirección de Wallet
              </p>
              <p className="text-sm text-gray-200 font-mono break-all">
                {cuenta}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Right Column - Network & Transaction Status Stacked */}
        <div className="space-y-6">
          <Card className="bg-gray-900 border-gray-800 hover:border-indigo-500/50 transition-all duration-300 group">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-indigo-200/65 flex items-center gap-2">
                <Shield className="w-4 h-4" />
                Red
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <span className="text-2xl font-bold text-gray-200 block">
                  Ethereum
                </span>
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-500/10 rounded-full border border-indigo-500/20">
                  <div className="w-2 h-2 bg-indigo-400 rounded-full"></div>
                  <span className="text-xs text-indigo-300 font-medium">
                    Mainnet
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gray-900 border-gray-800 hover:border-indigo-500/50 transition-all duration-300 group">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-indigo-200/65 flex items-center gap-2">
                <Activity className="w-4 h-4" />
                Transacciones
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <span className="text-2xl font-bold text-gray-200 block">
                  Activo
                </span>
                <p className="text-xs text-indigo-200/65">
                  Listo para interactuar
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Link href="/ofertas">
          <Card className="bg-gray-900 border-gray-800 hover:border-indigo-500/50 transition-all duration-300 group cursor-pointer h-full">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="space-y-2">
                  <h3 className="text-xl font-semibold text-gray-200 group-hover:text-indigo-200 transition-colors">
                    Ofertas Polygon
                  </h3>
                  <p className="text-sm text-indigo-200/65">
                    Crea y gestiona ofertas de intercambio entre ETH y MATIC
                  </p>
                </div>
                <ArrowRight className="w-6 h-6 text-indigo-400 group-hover:translate-x-1 transition-transform" />
              </div>
            </CardContent>
          </Card>
        </Link>
        <Link href="/swap">
          <Card className="bg-gray-900 border-gray-800 hover:border-indigo-500/50 transition-all duration-300 group cursor-pointer h-full">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="space-y-2">
                  <h3 className="text-xl font-semibold text-gray-200 group-hover:text-indigo-200 transition-colors">
                    Swap ETH → Polygon
                  </h3>
                  <p className="text-sm text-indigo-200/65">
                    Intercambia ETH por MATIC de forma segura
                  </p>
                </div>
                <ArrowRight className="w-6 h-6 text-indigo-400 group-hover:translate-x-1 transition-transform" />
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>
    </div>
  );
};

export default DashboardContainer;
/* <Card className="bg-gray-900 border-gray-800 opacity-50 cursor-not-allowed">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="space-y-2">
                <h3 className="text-xl font-semibold text-gray-200">
                  Más funciones
                </h3>
                <p className="text-sm text-indigo-200/65">Próximamente...</p>
              </div>
            </div>
          </CardContent>
        </Card>*/
/*<div className="min-h-[60vh] flex items-center justify-center bg-gray-950">
        <Card className="max-w-md mx-auto bg-gray-900 border-gray-800">
          <CardContent className="pt-6">
            <div className="text-center space-y-4">
              <div className="mx-auto w-16 h-16 bg-indigo-500/10 rounded-full flex items-center justify-center">
                <AlertTriangle className="w-8 h-8 text-indigo-400" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-semibold text-gray-200">
                  Acceso Restringido
                </h3>
                <p className="text-indigo-200/65">
                  Por favor conecta tu wallet para acceder al dashboard y todas
                  las funcionalidades de la aplicación.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>*/
