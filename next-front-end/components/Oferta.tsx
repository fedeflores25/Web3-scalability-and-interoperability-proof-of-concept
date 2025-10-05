"use client";

import React, { useEffect, useState } from "react";
import { useContract, type Oferta } from "../context/ContractContext";
import { Card, CardHeader, CardTitle, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import {
  Loader2,
  CheckCircle,
  XCircle,
  Wallet,
  TrendingUp,
} from "lucide-react";
import { useRouter } from "next/navigation";

const OfertasPolygon: React.FC = () => {
  const router = useRouter();

  const {
    cuenta,
    getOfertasPolygon,
    aceptarOfertaPolygon,
    balanceFakeMatic,
    crearOfertaEth,
  } = useContract();
  const [ofertas, setOfertas] = useState<Oferta[]>([]);
  const [loading, setLoading] = useState(false);
  const [aceptando, setAceptando] = useState<number | null>(null);
  const [fakeBalance, setFakeBalance] = useState<number>(0);

  // --- Crear oferta ---
  const [cantidadEth, setCantidadEth] = useState<number>(0);
  const [cantidadMatic, setCantidadMatic] = useState<number>(0);
  const [creando, setCreando] = useState(false);

  const cargarDatos = async () => {
    if (!cuenta) return;
    setLoading(true);
    try {
      const [ofertasData, bal] = await Promise.all([
        getOfertasPolygon(),
        balanceFakeMatic(),
      ]);
      setOfertas(ofertasData);
      console.log("OFERTAS", ofertasData);
      setFakeBalance(Number(bal));
    } catch (err) {
      console.error("Error cargando datos:", err);
      setOfertas([]);
      setFakeBalance(0);
    } finally {
      setLoading(false);
    }
  };

  const handleAceptar = async (oferta: Oferta) => {
    setAceptando(oferta.id);

    // chequeo previo
    if (oferta.aceptada || oferta.completada) {
      alert("Esta oferta ya no está disponible para aceptar");
      setAceptando(null);
      return;
    }

    try {
      await aceptarOfertaPolygon(oferta.id);
      await cargarDatos();
    } catch (err: any) {
      console.error("Error aceptando oferta:", err);
      alert("Error aceptando oferta; mira la consola para más info");
    } finally {
      setAceptando(null);
    }
  };

  const handleCrearOferta = async () => {
    if (cantidadEth <= 0 || cantidadMatic <= 0) {
      alert("Ingresa cantidades válidas de ETH y MATIC");
      return;
    }
    setCreando(true);
    try {
      await crearOfertaEth(cantidadEth, cantidadMatic);
      setCantidadEth(0);
      setCantidadMatic(0);
      await cargarDatos();
    } catch (err) {
      console.error("Error creando oferta:", err);
      alert("Error creando oferta; mira la consola");
    } finally {
      setCreando(false);
    }
  };

  useEffect(() => {
    if (!cuenta) router.replace("/signin");
    cargarDatos();
    const interval = setInterval(cargarDatos, 5000);
    return () => clearInterval(interval);
  }, [cuenta]);

  if (!cuenta) {
    return (
      <Card className="max-w-lg mx-auto p-6 text-center bg-gray-900 border-gray-800">
        <CardContent>
          <XCircle className="w-16 h-16 mx-auto mb-4 text-indigo-400" />
          <h3 className="text-xl font-semibold mb-2 text-gray-200">
            Conecta tu Wallet
          </h3>
          <p className="text-indigo-200/65">
            Necesitas conectar tu wallet para ver las ofertas
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="w-full mx-auto  space-y-6">
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="rounded-full bg-gray-800/40 p-2">
                <Wallet className="h-6 w-6 text-indigo-400" />
              </div>
              <div>
                <p className="text-sm text-indigo-200/65">Balance FakeMATIC</p>
                <p className="text-3xl font-bold text-gray-200">
                  {fakeBalance} MATIC
                </p>
              </div>
            </div>
            <div className="rounded-full bg-gradient-to-r from-indigo-600 to-indigo-500 p-3">
              <TrendingUp className="h-6 w-6 text-white" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-gray-900 border-gray-800">
        <CardHeader>
          <CardTitle className="text-2xl">
            <span className="bg-gradient-to-r from-indigo-200 via-indigo-300 to-indigo-200 bg-clip-text text-transparent">
              Crear Nueva Oferta
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-4 items-end">
          <div className="flex flex-col w-full md:w-auto">
            <p className="text-sm font-medium mb-2 text-gray-300">
              ETH a ofrecer
            </p>
            <Input
              type="number"
              placeholder="Cantidad de ETH"
              value={cantidadEth}
              onChange={(e) => setCantidadEth(Number(e.target.value))}
              className="bg-gray-800 border-gray-700 text-gray-200 placeholder:text-gray-500 focus:border-indigo-500 focus:ring-indigo-500"
            />
          </div>

          <div className="flex flex-col w-full md:w-auto">
            <p className="text-sm font-medium mb-2 text-gray-300">
              MATIC deseado
            </p>
            <Input
              type="number"
              placeholder="Cantidad de MATIC"
              value={cantidadMatic}
              onChange={(e) => setCantidadMatic(Number(e.target.value))}
              className="bg-gray-800 border-gray-700 text-gray-200 placeholder:text-gray-500 focus:border-indigo-500 focus:ring-indigo-500"
            />
          </div>

          <Button
            onClick={handleCrearOferta}
            disabled={creando}
            className="bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-600 text-white border-0 transition-all duration-300 hover:scale-105"
          >
            {creando ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Creando...
              </>
            ) : (
              "Crear Oferta"
            )}
          </Button>
        </CardContent>
      </Card>

      <Card className="bg-gray-900 border-gray-800">
        <CardHeader>
          <CardTitle className="flex items-center justify-between text-2xl">
            <span className="bg-gradient-to-r from-indigo-200 via-indigo-300 to-indigo-200 bg-clip-text text-transparent">
              Ofertas Polygon
            </span>
            {loading && (
              <Loader2 className="w-5 h-5 animate-spin text-indigo-400" />
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {ofertas.length === 0 ? (
            <p className="text-center text-indigo-200/65">
              No hay ofertas disponibles
            </p>
          ) : (
            ofertas.map((oferta) => (
              <Card
                key={oferta.id}
                className="bg-gray-800 border-gray-700 relative overflow-hidden group"
              >
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-indigo-500 to-indigo-600" />

                <CardContent className="flex flex-col md:flex-row justify-between items-start md:items-center space-y-4 md:space-y-0 md:space-x-4 py-4">
                  <div className="space-y-2 text-sm">
                    <p className="text-gray-300">
                      <strong className="text-indigo-300">Creador:</strong>{" "}
                      <span className="font-mono text-xs">
                        {oferta.creador}
                      </span>
                    </p>
                    <p className="text-gray-300">
                      <strong className="text-indigo-300">ETH:</strong>{" "}
                      {oferta.cantidadEth}
                    </p>
                    <p className="text-gray-300">
                      <strong className="text-indigo-300">MATIC:</strong>{" "}
                      {oferta.cantidadMatic}
                    </p>
                    <p className="flex items-center space-x-2">
                      {oferta.aceptada ? (
                        <>
                          <CheckCircle className="w-4 h-4 text-green-400" />
                          <span className="text-green-400 font-medium">
                            Aceptada
                          </span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-4 h-4 text-indigo-400" />
                          <span className="text-indigo-300 font-medium">
                            Pendiente
                          </span>
                        </>
                      )}
                    </p>
                  </div>

                  <Button
                    onClick={() => handleAceptar(oferta)}
                    disabled={oferta.aceptada || aceptando === oferta.id}
                    size="sm"
                    className="bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-600 text-white border-0 transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                  >
                    {aceptando === oferta.id ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Aceptando...
                      </>
                    ) : oferta.aceptada ? (
                      "Aceptada"
                    ) : (
                      "Aceptar"
                    )}
                  </Button>
                </CardContent>
              </Card>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
};
export default OfertasPolygon;
