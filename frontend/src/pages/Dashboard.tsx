import type React from "react"
import ContractInteractions from "../components/ContractInteractions"
import { useContract } from "../context/ContractContext"
import { Shield, AlertTriangle, Activity } from "lucide-react"
import { Card, CardHeader, CardTitle, CardContent } from "../components/ui/card"
const Dashboard: React.FC = () => {
  const { cuenta } = useContract()

  if (!cuenta) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Card className="max-w-md mx-auto bg-card border-border">
          <CardContent className="pt-6">
            <div className="text-center space-y-4">
              <div className="mx-auto w-16 h-16 bg-destructive/10 rounded-full flex items-center justify-center">
                <AlertTriangle className="w-8 h-8 text-destructive" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-semibold text-foreground">Acceso Restringido</h3>
                <p className="text-muted-foreground">
                  Por favor conecta tu wallet para acceder al dashboard y todas las funcionalidades de la aplicación.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center space-x-3 mb-2">
          <Activity className="w-8 h-8 text-primary" />
          <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
        </div>
        <p className="text-muted-foreground">Gestiona tus interacciones con smart contracts de forma segura</p>
      </div>

      {/* Estado de la conexion */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card className="bg-card border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Estado de Conexión</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-lg font-semibold text-foreground">Conectado</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {cuenta.slice(0, 10)}...{cuenta.slice(-8)}
            </p>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Red</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-2">
              <Shield className="w-5 h-5 text-accent" />
              <span className="text-lg font-semibold text-foreground">Ethereum</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">Mainnet</p>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Transacciones</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-2">
              <Activity className="w-5 h-5 text-primary" />
              <span className="text-lg font-semibold text-foreground">Activo</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">Listo para interactuar</p>
          </CardContent>
        </Card>
      </div>

      {/* Contract Interactions */}
      <div>
        <ContractInteractions />
      </div>
    </div>
  )
}

export default Dashboard
