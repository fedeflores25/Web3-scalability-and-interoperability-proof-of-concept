import type React from "react"
import { useState } from "react"
import { useContract } from "../context/ContractContext"
import { Send, MessageSquare, Loader2 } from "lucide-react"
import { Button } from "../components/ui/button"
import { Input } from "../components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card"

const ContractInteractions: React.FC = () => {
  const { mensaje, setMensaje, cargando } = useContract()
  const [nuevoMensaje, setNuevoMensaje] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (nuevoMensaje.trim()) {
      await setMensaje(nuevoMensaje)
      setNuevoMensaje("")
    }
  }

  return (
    <div className="space-y-6">
      {/* Mensaje actual del contrato */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2 text-foreground">
            <MessageSquare className="w-5 h-5 text-primary" />
            <span>Mensaje Actual del Contrato</span>
          </CardTitle>
          <CardDescription>Este es el mensaje almacenado actualmente en el smart contract</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="bg-muted/50 rounded-lg p-4 border-l-4 border-primary">
            <p className="text-foreground font-medium">{mensaje || "No hay mensaje configurado"}</p>
          </div>
        </CardContent>
      </Card>

      {/* Formulario para actualizar el mensaje del contrato */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2 text-foreground">
            <Send className="w-5 h-5 text-accent" />
            <span>Actualizar Mensaje</span>
          </CardTitle>
          <CardDescription>Envía una nueva transacción para actualizar el mensaje del contrato</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="mensaje" className="text-sm font-medium text-foreground">
                Nuevo Mensaje
              </label>
              <Input
                id="mensaje"
                type="text"
                value={nuevoMensaje}
                onChange={(e) => setNuevoMensaje(e.target.value)}
                placeholder="Escribe tu nuevo mensaje aquí..."
                required
                className="bg-input border-border focus:ring-ring focus:border-ring"
                disabled={cargando}
              />
            </div>

            <Button
              type="submit"
              disabled={cargando || !nuevoMensaje.trim()}
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-2 px-4 rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {cargando ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Procesando Transacción...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 mr-2" />
                  Actualizar Mensaje
                </>
              )}
            </Button>
          </form>

          {/* Informaccion de la transaccion */}
          <div className="mt-4 p-3 bg-accent/10 rounded-lg border border-accent/20">
            <p className="text-xs text-accent-foreground">
              💡 <strong>Nota:</strong> Esta acción requiere una transacción en la blockchain y puede tomar unos
              momentos en procesarse.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default ContractInteractions
