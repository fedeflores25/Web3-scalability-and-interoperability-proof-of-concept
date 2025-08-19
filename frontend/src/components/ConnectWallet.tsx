import type React from "react"
import { useContract } from "../context/ContractContext"
import { Wallet, AlertCircle } from "lucide-react"
import { Button } from "./ui/button"
import { Alert, AlertDescription } from "./ui/alert"

const ConnectWallet: React.FC = () => {
  const { cuenta, inicializarWeb3, error } = useContract()

  const handleConnect = async () => {
    await inicializarWeb3()
  }

  if (cuenta) {
    return null
  }

  return (
    <div className="max-w-md mx-auto">
      <div className="bg-card rounded-xl border border-border p-8 shadow-lg">
        <div className="text-center space-y-6">
          {/* Icono */}
          <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
            <Wallet className="w-8 h-8 text-primary" />
          </div>

          {/* Titulo y descripccion*/}
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-foreground">Conectar Wallet</h2>
            <p className="text-muted-foreground">
              Conecta tu wallet para acceder a todas las funcionalidades de la aplicación
            </p>
          </div>

          {/* Boton para conectarse */}
          <Button
            onClick={handleConnect}
            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-3 px-6 rounded-lg transition-all duration-200 transform hover:scale-105"
            size="lg"
          >
            <Wallet className="w-5 h-5 mr-2" />
            Conectar Wallet
          </Button>

          {/* Mensaje de error */}
          {error && (
            <Alert variant="destructive" className="text-left">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Nota de segurar */}
          <div className="text-xs text-muted-foreground bg-muted/50 p-3 rounded-lg">
            <p>🔒 Tu wallet se conecta de forma segura. Nunca compartimos tu información privada.</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ConnectWallet
