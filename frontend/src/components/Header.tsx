import type React from "react"
import { Link } from "react-router-dom"
import { useContract } from "../context/ContractContext"
import { Wallet, Home, BarChart3 } from "lucide-react"

const Header: React.FC = () => {
  const { cuenta } = useContract()

  return (
    <header className="bg-card border-b border-border shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Nav */}
          <div className="flex items-center space-x-8">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <Wallet className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold text-foreground">Web3 App</span>
            </div>

            <nav className="hidden md:flex space-x-6">
              <Link
                to="/"
                className="flex items-center space-x-2 text-muted-foreground hover:text-foreground transition-colors duration-200 px-3 py-2 rounded-md hover:bg-muted"
              >
                <Home className="w-4 h-4" />
                <span>Home</span>
              </Link>
              <Link
                to="/dashboard"
                className="flex items-center space-x-2 text-muted-foreground hover:text-foreground transition-colors duration-200 px-3 py-2 rounded-md hover:bg-muted"
              >
                <BarChart3 className="w-4 h-4" />
                <span>Dashboard</span>
              </Link>
            </nav>
          </div>

          {/* Estado de la wallet */}
          <div className="flex items-center">
            {cuenta ? (
              <div className="flex items-center space-x-3 bg-muted px-4 py-2 rounded-lg">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-sm font-medium text-foreground">
                  {cuenta.slice(0, 6)}...{cuenta.slice(-4)}
                </span>
              </div>
            ) : (
              <div className="flex items-center space-x-3 bg-muted px-4 py-2 rounded-lg">
                <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                <span className="text-sm text-muted-foreground">No conectado</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}

export default Header
