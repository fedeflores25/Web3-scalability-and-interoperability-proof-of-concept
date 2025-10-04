"use client"

import React, { useEffect, useState } from "react";
import { useContract, type Oferta } from "../context/ContractContext";
import { Card, CardHeader, CardTitle, CardContent } from "../components/ui/card";
import { Button} from "../components/ui/button";
import { Input} from "../components/ui/input";
import { Loader2, CheckCircle, XCircle } from "lucide-react";

const OfertasPolygon: React.FC = () => {
  const { cuenta, getOfertasPolygon, aceptarOfertaPolygon, balanceFakeMatic, crearOfertaEth } = useContract();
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
      const [ofertasData, bal] = await Promise.all([getOfertasPolygon(), balanceFakeMatic()]);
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
    cargarDatos();
    const interval = setInterval(cargarDatos, 5000);
    return () => clearInterval(interval);
  }, [cuenta]);

  if (!cuenta) {
    return (
      <Card className="max-w-lg mx-auto p-6 text-center">
        <CardContent>
          <XCircle className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
          <h3 className="text-xl font-semibold mb-2">Conecta tu Wallet</h3>
          <p className="text-muted-foreground">Necesitas conectar tu wallet para ver las ofertas</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Balance FakeMATIC: {fakeBalance} MATIC</CardTitle>
        </CardHeader>
      </Card>

      {/* Formulario para crear oferta */}
      <Card>
        <CardHeader>
          <CardTitle>Crear Nueva Oferta</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-4 items-center">
  <div className="flex flex-col w-full md:w-auto">
    <p className="text-sm font-medium mb-1">ETH a ofrecer</p>
    <Input
      type="number"
      placeholder="Cantidad de ETH"
      value={cantidadEth}
      onChange={(e) => setCantidadEth(Number(e.target.value))}
    />
  </div>

  <div className="flex flex-col w-full md:w-auto">
    <p className="text-sm font-medium mb-1">MATIC deseado</p>
    <Input
      type="number"
      placeholder="Cantidad de MATIC"
      value={cantidadMatic}
      onChange={(e) => setCantidadMatic(Number(e.target.value))}
    />
  </div>

  <Button onClick={handleCrearOferta} disabled={creando}>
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

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            Ofertas Polygon
            {loading && <Loader2 className="w-5 h-5 animate-spin" />}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {ofertas.length === 0 ? (
            <p className="text-center text-muted-foreground">No hay ofertas disponibles</p>
          ) : (
            ofertas.map((oferta) => (
              <Card key={oferta.id} className="border-l-4 border-l-primary">
                <CardContent className="flex flex-col md:flex-row justify-between items-center space-y-2 md:space-y-0 md:space-x-4">
                  <div>
                    <p><strong>Creador:</strong> {oferta.creador}</p>
                    <p><strong>ETH:</strong> {oferta.cantidadEth}</p>
                    <p><strong>MATIC:</strong> {oferta.cantidadMatic}</p>
                    <p className="flex items-center space-x-1">
                      {oferta.aceptada ? (
                        <CheckCircle className="w-4 h-4 text-green-500" />
                      ) : (
                        <XCircle className="w-4 h-4 text-red-500" />
                      )}
                      <span>{oferta.aceptada ? "Aceptada" : "Pendiente"}</span>
                    </p>
                  </div>
                  <Button
                    onClick={() => handleAceptar(oferta)}
                    disabled={oferta.aceptada || aceptando === oferta.id}
                    size="sm"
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
