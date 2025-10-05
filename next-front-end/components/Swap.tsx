"use client";

import type React from "react";
import { useState, useEffect, useCallback } from "react";
import { useContract } from "@/context/ContractContext";
import type { SwapItem } from "@/context/ContractContext";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import {
  ArrowRightLeft,
  Wallet,
  CheckCircle,
  XCircle,
  Eye,
  EyeOff,
  Loader2,
} from "lucide-react";
import { useRouter } from "next/navigation";

const Swap: React.FC = () => {
  const router = useRouter();
  const {
    cuenta,
    crearSwapEth,
    depositarMatic,
    getSwapsMerged,
    balanceFakeMatic,
  } = useContract();

  const [usuario2, setUsuario2] = useState("");
  const [cantidad, setCantidad] = useState<number>(0);
  const [swaps, setSwaps] = useState<SwapItem[]>([]);
  const [swapDetalles, setSwapDetalles] = useState<{ [key: string]: SwapItem }>(
    {}
  );
  const [fakeBalance, setFakeBalance] = useState<number>(0);
  const [loading, setLoading] = useState(false);
  const [creatingSwap, setCreatingSwap] = useState(false);
  const [depositingSwap, setDepositingSwap] = useState<string | null>(null);

  const cargarDatos = useCallback(async () => {
    if (!cuenta) return;

    setLoading(true);
    try {
      const [merged, bal] = await Promise.all([
        getSwapsMerged(),
        balanceFakeMatic(),
      ]);
      setSwaps(merged);
      setFakeBalance(Number(bal));
    } catch (err) {
      console.error("Error cargando datos:", err);
      setSwaps([]);
      setFakeBalance(0);
    } finally {
      setLoading(false);
    }
  }, [cuenta, getSwapsMerged, balanceFakeMatic]);

  useEffect(() => {
    if (!cuenta) router.replace("/signin");

    if (cuenta) {
      cargarDatos();
      const interval = setInterval(cargarDatos, 5000);
      return () => clearInterval(interval);
    }
  }, [cuenta, cargarDatos]);

  const handleCrearSwap = async () => {
    if (!usuario2.trim()) return alert("Ingresa la dirección del otro usuario");
    if (cantidad <= 0) return alert("Cantidad debe ser mayor a 0");

    setCreatingSwap(true);
    try {
      await crearSwapEth(usuario2, cantidad);
      setUsuario2("");
      setCantidad(0);
      await cargarDatos();
    } catch (err) {
      console.error("Error creando swap:", err);
      alert("Error creando swap; mira la consola");
    } finally {
      setCreatingSwap(false);
    }
  };

  const handleDepositar = async (swap: SwapItem) => {
    setDepositingSwap(String(swap.id));
    try {
      await depositarMatic(swap.id);
      await cargarDatos();
    } catch (err: any) {
      console.error("Error depositando:", err);
      const reason = err?.reason || err?.message || String(err);
      alert("Error depositando: " + reason);
    } finally {
      setDepositingSwap(null);
    }
  };

  const toggleDetalles = (swapId: string, swap: SwapItem) => {
    setSwapDetalles((prev) => {
      const newState = { ...prev };
      if (prev[swapId]) {
        delete newState[swapId];
      } else {
        newState[swapId] = swap;
      }
      return newState;
    });
  };

  if (!cuenta) {
    return (
      <div className="relative mx-auto max-w-4xl p-6">
        <Card>
          <CardContent className="py-12 text-center">
            <div className="mb-6 inline-flex rounded-full bg-gray-800/40 p-4">
              <Wallet className="h-16 w-16 text-indigo-400" />
            </div>
            <CardTitle className="mb-2 text-2xl">Conecta tu Wallet</CardTitle>
            <CardDescription>
              Necesitas conectar tu wallet para usar el sistema de swaps
            </CardDescription>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="relative mx-auto max-w-6xl space-y-8 p-6">
      <Card>
        <CardHeader>
          <div className="flex items-center space-x-2">
            <Wallet className="h-5 w-5 text-indigo-400" />
            <CardTitle>Información de Cuenta</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-indigo-200/65">
              Cuenta conectada:
            </span>
            <div className="rounded-full bg-gray-800/60 px-3 py-1.5 font-mono text-sm text-indigo-200">
              {cuenta.slice(0, 6)}...{cuenta.slice(-4)}
            </div>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-indigo-200/65">
              Balance FakeMATIC:
            </span>
            <div className="rounded-full bg-gradient-to-r from-indigo-600 to-indigo-500 px-4 py-1.5 font-bold text-white">
              {fakeBalance} MATIC
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Crear Nuevo Swap</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-200">
              Dirección Usuario Polygon (destino)
            </label>
            <Input
              placeholder="0x..."
              value={usuario2}
              onChange={(e) => setUsuario2(e.target.value)}
              className="border-gray-700 bg-gray-900/50 font-mono text-gray-200 placeholder:text-gray-500 focus:border-indigo-500 focus:ring-indigo-500"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-200">
              Cantidad ETH
            </label>
            <Input
              type="number"
              placeholder="0.0"
              value={cantidad || ""}
              onChange={(e) => setCantidad(Number(e.target.value))}
              min="0"
              step="0.001"
              className="border-gray-700 bg-gray-900/50 text-gray-200 placeholder:text-gray-500 focus:border-indigo-500 focus:ring-indigo-500"
            />
          </div>
          <button
            onClick={handleCrearSwap}
            disabled={creatingSwap || !usuario2.trim() || cantidad <= 0}
            className="group relative inline-flex w-full items-center justify-center rounded-lg bg-gradient-to-t from-indigo-600 to-indigo-500 bg-[length:100%_100%] bg-[bottom] px-6 py-3 font-semibold text-white transition-all duration-200 hover:bg-[length:100%_150%] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {creatingSwap ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Creando Swap...
              </>
            ) : (
              "Crear Swap (crea y deposita ETH)"
            )}
          </button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Lista de Swaps</CardTitle>
            {loading && (
              <Loader2 className="h-5 w-5 animate-spin text-indigo-400" />
            )}
          </div>
        </CardHeader>
        <CardContent>
          {swaps.length === 0 ? (
            <div className="py-12 text-center">
              <div className="mb-4 inline-flex rounded-full bg-gray-800/40 p-4">
                <ArrowRightLeft className="h-12 w-12 text-indigo-400/50" />
              </div>
              <p className="text-indigo-200/65">No hay swaps disponibles</p>
            </div>
          ) : (
            <div className="space-y-4">
              {swaps.map((swap) => (
                <Card key={swap.id} className="bg-gray-900/50">
                  <CardContent className="space-y-5 pt-6">
                    <div className="flex items-center justify-between">
                      <div className="rounded-full bg-gray-800/60 px-3 py-1.5 font-mono text-sm text-indigo-200">
                        ID: {swap.id}
                      </div>
                      <div
                        className={`flex items-center space-x-1.5 rounded-full px-3 py-1.5 text-sm font-semibold ${
                          swap.completado
                            ? "bg-gradient-to-r from-green-600 to-green-500 text-white"
                            : "bg-gray-800/60 text-gray-300"
                        }`}
                      >
                        {swap.completado ? (
                          <>
                            <CheckCircle className="h-3.5 w-3.5" />
                            <span>Completado</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="h-3.5 w-3.5" />
                            <span>Pendiente</span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                      <div className="space-y-3 rounded-lg bg-gray-800/30 p-4">
                        <h4 className="font-semibold text-gray-200">
                          Usuario ETH
                        </h4>
                        <p className="font-mono text-xs text-indigo-200/65">
                          {swap.usuarioEth.slice(0, 10)}...
                          {swap.usuarioEth.slice(-8)}
                        </p>
                        <div className="flex items-center space-x-3">
                          <div
                            className={`flex items-center space-x-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                              swap.usuarioEthDeposito
                                ? "bg-gradient-to-r from-green-600 to-green-500 text-white"
                                : "bg-red-500/20 text-red-300"
                            }`}
                          >
                            {swap.usuarioEthDeposito ? (
                              <>
                                <CheckCircle className="h-3 w-3" />
                                <span>Depositado</span>
                              </>
                            ) : (
                              <>
                                <XCircle className="h-3 w-3" />
                                <span>Sin depositar</span>
                              </>
                            )}
                          </div>
                          <span className="font-semibold text-gray-200">
                            {swap.cantidadEth} ETH
                          </span>
                        </div>
                      </div>

                      <div className="space-y-3 rounded-lg bg-gray-800/30 p-4">
                        <h4 className="font-semibold text-gray-200">
                          Usuario Polygon
                        </h4>
                        <p className="font-mono text-xs text-indigo-200/65">
                          {swap.usuarioPolygon.slice(0, 10)}...
                          {swap.usuarioPolygon.slice(-8)}
                        </p>
                        <div className="flex items-center space-x-3">
                          <div
                            className={`flex items-center space-x-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                              swap.usuarioPolygonDeposito
                                ? "bg-gradient-to-r from-green-600 to-green-500 text-white"
                                : "bg-red-500/20 text-red-300"
                            }`}
                          >
                            {swap.usuarioPolygonDeposito ? (
                              <>
                                <CheckCircle className="h-3 w-3" />
                                <span>Depositado</span>
                              </>
                            ) : (
                              <>
                                <XCircle className="h-3 w-3" />
                                <span>Sin depositar</span>
                              </>
                            )}
                          </div>
                          <span className="font-semibold text-gray-200">
                            {swap.cantidadMatic} MATIC
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-gray-800 pt-4">
                      <div className="flex space-x-2">
                        {!swap.completado && !swap.usuarioPolygonDeposito && (
                          <button
                            onClick={() => handleDepositar(swap)}
                            disabled={
                              depositingSwap !== null &&
                              Number(depositingSwap) === swap.id
                            }
                            className="inline-flex items-center rounded-lg bg-gradient-to-t from-indigo-600 to-indigo-500 bg-[length:100%_100%] bg-[bottom] px-4 py-2 text-sm font-semibold text-white transition-all duration-200 hover:bg-[length:100%_150%] disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {depositingSwap !== null &&
                            Number(depositingSwap) === swap.id ? (
                              <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Depositando...
                              </>
                            ) : (
                              "Depositar FakeMATIC"
                            )}
                          </button>
                        )}
                      </div>

                      <button
                        onClick={() => toggleDetalles(String(swap.id), swap)}
                        className="inline-flex items-center rounded-lg border border-gray-700 bg-gray-800/50 px-4 py-2 text-sm font-medium text-gray-200 transition-colors hover:bg-gray-800"
                      >
                        {swapDetalles[swap.id] ? (
                          <>
                            <EyeOff className="mr-2 h-4 w-4" />
                            Ocultar Detalles
                          </>
                        ) : (
                          <>
                            <Eye className="mr-2 h-4 w-4" />
                            Ver Detalles
                          </>
                        )}
                      </button>
                    </div>

                    {swapDetalles[swap.id] && (
                      <div className="rounded-lg bg-gray-800/50 p-4">
                        <pre className="overflow-x-auto text-xs text-gray-300">
                          {JSON.stringify(swap, null, 2)}
                        </pre>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Swap;
