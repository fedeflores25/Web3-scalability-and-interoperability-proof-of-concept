"use client"

import type React from "react"
import { useState, useEffect, useCallback } from "react"
import { useContract } from "../context/ContractContext"
import type { SwapItem } from "../context/ContractContext"
import { Card, CardHeader, CardTitle, CardContent } from "../components/ui/card"
import { Button } from "../components/ui/button"
import { Input } from "../components/ui/input"
import { Badge } from "../components/ui/badge"
import { ArrowRightLeft, Wallet, CheckCircle, XCircle, Eye, EyeOff, Loader2 } from "lucide-react"

const Swap: React.FC = () => {
  const { cuenta, crearSwapEth, depositarMatic, getSwapsMerged, balanceFakeMatic } = useContract()

  const [usuario2, setUsuario2] = useState("")
  const [cantidad, setCantidad] = useState<number>(0)
  const [swaps, setSwaps] = useState<SwapItem[]>([])
  const [swapDetalles, setSwapDetalles] = useState<{ [key: string]: SwapItem }>({})
  const [fakeBalance, setFakeBalance] = useState<number>(0)
  const [loading, setLoading] = useState(false)
  const [creatingSwap, setCreatingSwap] = useState(false)
  const [depositingSwap, setDepositingSwap] = useState<string | null>(null)

  const cargarDatos = useCallback(async () => {
    if (!cuenta) return

    setLoading(true)
    try {
      const [merged, bal] = await Promise.all([getSwapsMerged(), balanceFakeMatic()])
      setSwaps(merged)
      setFakeBalance(Number(bal))
    } catch (err) {
      console.error("Error cargando datos:", err)
      setSwaps([])
      setFakeBalance(0)
    } finally {
      setLoading(false)
    }
  }, [cuenta, getSwapsMerged, balanceFakeMatic])

  useEffect(() => {
    if (cuenta) {
      cargarDatos()
      const interval = setInterval(cargarDatos, 5000)
      return () => clearInterval(interval)
    }
  }, [cuenta, cargarDatos])

  const handleCrearSwap = async () => {
    if (!usuario2.trim()) return alert("Ingresa la dirección del otro usuario")
    if (cantidad <= 0) return alert("Cantidad debe ser mayor a 0")

    setCreatingSwap(true)
    try {
      await crearSwapEth(usuario2, cantidad)
      setUsuario2("")
      setCantidad(0)
      await cargarDatos()
    } catch (err) {
      console.error("Error creando swap:", err)
      alert("Error creando swap; mira la consola")
    } finally {
      setCreatingSwap(false)
    }
  }

  const handleDepositar = async (swap: SwapItem) => {
    setDepositingSwap(String(swap.id))
    try {
      await depositarMatic(swap.id)
      await cargarDatos()
    } catch (err: any) {
      console.error("Error depositando:", err)
      const reason = err?.reason || err?.message || String(err)
      alert("Error depositando: " + reason)
    } finally {
      setDepositingSwap(null)
    }
  }

  const toggleDetalles = (swapId: string, swap: SwapItem) => {
  setSwapDetalles(prev => {
    const newState = { ...prev };
    if (prev[swapId]) {
      delete newState[swapId]; // elimina la clave en vez de poner undefined
    } else {
      newState[swapId] = swap; // agrega la clave
    }
    return newState;
  });
};
  if (!cuenta) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <Card className="text-center">
          <CardContent className="pt-6">
            <Wallet className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-xl font-semibold mb-2">Conecta tu Wallet</h3>
            <p className="text-muted-foreground">Necesitas conectar tu wallet para usar el sistema de swaps</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="flex items-center justify-center space-x-2">
          <ArrowRightLeft className="w-8 h-8 text-primary" />
          <h1 className="text-3xl font-bold">Swap ETH → Polygon</h1>
        </div>
        <p className="text-muted-foreground">Intercambia ETH por MATIC de forma segura y descentralizada</p>
      </div>

      {/* Account Info */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Wallet className="w-5 h-5" />
            <span>Información de Cuenta</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">Cuenta conectada:</span>
            <Badge variant="outline" className="font-mono">
              {cuenta.slice(0, 6)}...{cuenta.slice(-4)}
            </Badge>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">Balance FakeMATIC:</span>
            <Badge variant="secondary" className="font-semibold">
              {fakeBalance} MATIC
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Create Swap Form */}
      <Card>
        <CardHeader>
          <CardTitle>Crear Nuevo Swap</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Dirección Usuario Polygon (destino)</label>
            <Input
              placeholder="0x..."
              value={usuario2}
              onChange={(e) => setUsuario2(e.target.value)}
              className="font-mono"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Cantidad ETH</label>
            <Input
              type="number"
              placeholder="0.0"
              value={cantidad || ""}
              onChange={(e) => setCantidad(Number(e.target.value))}
              min="0"
              step="0.001"
            />
          </div>
          <Button
            onClick={handleCrearSwap}
            disabled={creatingSwap || !usuario2.trim() || cantidad <= 0}
            className="w-full"
          >
            {creatingSwap ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Creando Swap...
              </>
            ) : (
              "Crear Swap (crea y deposita ETH)"
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Swaps List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Lista de Swaps</span>
            {loading && <Loader2 className="w-5 h-5 animate-spin" />}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {swaps.length === 0 ? (
            <div className="text-center py-8">
              <ArrowRightLeft className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground">No hay swaps disponibles</p>
            </div>
          ) : (
            <div className="space-y-4">
              {swaps.map((swap) => (
                <Card key={swap.id} className="border-l-4 border-l-primary">
                  <CardContent className="pt-6">
                    <div className="space-y-4">
                      {/* Swap ID */}
                      <div className="flex items-center justify-between">
                        <Badge variant="outline" className="font-mono">
                          ID: {swap.id}
                        </Badge>
                        <Badge variant={swap.completado ? "default" : "secondary"}>
                          {swap.completado ? (
                            <>
                              <CheckCircle className="w-3 h-3 mr-1" />
                              Completado
                            </>
                          ) : (
                            <>
                              <XCircle className="w-3 h-3 mr-1" />
                              Pendiente
                            </>
                          )}
                        </Badge>
                      </div>

                      {/* ETH User Info */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <h4 className="font-semibold text-sm">Usuario ETH</h4>
                          <div className="space-y-1">
                            <p className="font-mono text-xs text-muted-foreground">
                              {swap.usuarioEth.slice(0, 10)}...{swap.usuarioEth.slice(-8)}
                            </p>
                            <div className="flex items-center space-x-2">
                              <Badge variant={swap.usuarioEthDeposito ? "default" : "destructive"} className="text-xs">
                                {swap.usuarioEthDeposito ? (
                                  <>
                                    <CheckCircle className="w-3 h-3 mr-1" />
                                    Depositado
                                  </>
                                ) : (
                                  <>
                                    <XCircle className="w-3 h-3 mr-1" />
                                    Sin depositar
                                  </>
                                )}
                              </Badge>
                              <span className="text-sm font-medium">{swap.cantidadEth} ETH</span>
                            </div>
                          </div>
                        </div>

                        {/* Polygon User Info */}
                        <div className="space-y-2">
                          <h4 className="font-semibold text-sm">Usuario Polygon</h4>
                          <div className="space-y-1">
                            <p className="font-mono text-xs text-muted-foreground">
                              {swap.usuarioPolygon.slice(0, 10)}...{swap.usuarioPolygon.slice(-8)}
                            </p>
                            <div className="flex items-center space-x-2">
                              <Badge
                                variant={swap.usuarioPolygonDeposito ? "default" : "destructive"}
                                className="text-xs"
                              >
                                {swap.usuarioPolygonDeposito ? (
                                  <>
                                    <CheckCircle className="w-3 h-3 mr-1" />
                                    Depositado
                                  </>
                                ) : (
                                  <>
                                    <XCircle className="w-3 h-3 mr-1" />
                                    Sin depositar
                                  </>
                                )}
                              </Badge>
                              <span className="text-sm font-medium">{swap.cantidadMatic} MATIC</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center justify-between pt-4 border-t">
                        <div className="flex space-x-2">
                          {!swap.completado && !swap.usuarioPolygonDeposito && (
                            <Button
                              onClick={() => handleDepositar(swap)}
                              disabled={depositingSwap !== null && Number(depositingSwap) === swap.id}
                              size="sm"
                            >
                              {depositingSwap !== null && Number(depositingSwap) === swap.id? (
                                <>
                                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                  Depositando...
                                </>
                              ) : (
                                "Depositar FakeMATIC"
                              )}
                            </Button>
                          )}
                        </div>

                        <Button variant="outline" size="sm" onClick={() => toggleDetalles(String(swap.id), swap)}>
                          {swapDetalles[swap.id] ? (
                            <>
                              <EyeOff className="w-4 h-4 mr-2" />
                              Ocultar Detalles
                            </>
                          ) : (
                            <>
                              <Eye className="w-4 h-4 mr-2" />
                              Ver Detalles
                            </>
                          )}
                        </Button>
                      </div>

                      {/* Details */}
                      {swapDetalles[swap.id] && (
                        <div className="mt-4 p-4 bg-muted rounded-lg">
                          <pre className="text-xs overflow-x-auto">{JSON.stringify(swap, null, 2)}</pre>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default Swap
