import type React from "react"
import ConnectWallet from "../components/ConnectWallet"
import { useContract } from "../context/ContractContext"
import { Zap, Shield, Globe, ArrowRight } from "lucide-react"
import { Button } from "../components/ui/button"
import { Card, CardDescription, CardHeader, CardTitle } from "../components/ui/card"
import { useNavigate } from "react-router-dom"
import Swap from "./Swap"
//import Swap from "./Swap"

const Home: React.FC = () => {
  const { cuenta } = useContract()
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-background">
      {/* Titulo y descripccion del home */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center space-y-8">
          <div className="space-y-4">
            <h1 className="text-4xl md:text-6xl font-bold text-foreground">
              Interactúa con
              <span className="text-primary"> Smart Contracts</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Una plataforma segura y moderna para gestionar tus interacciones con contratos inteligentes en la
              blockchain de Ethereum.
            </p>
          </div>

          {/* Estado y navegacion */}
          <div className="space-y-6">
            {!cuenta ? (
              <ConnectWallet />
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-center space-x-2 text-green-600">
                  <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="font-medium">Wallet Conectado</span>
                </div>
                <Button
                  className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-3 px-8 rounded-lg transition-all duration-200 transform hover:scale-105"
                  size="lg" 
                  onClick={() => navigate("/dashboard")}
                >
                  Ir al Dashboard
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
          <Swap/> 
      </div>
  )
}

export default Home
