import React, { createContext, useContext, useState, useEffect } from 'react';
import type { ContractContextType } from '../utils/types';
import { inicializarWeb3, getMensaje, setMensaje, getCurrentAccount } from '../utils/contracts';

const ContractContext = createContext<ContractContextType | undefined>(undefined);

export const ContractProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [web3, setWeb3] = useState<any>(null);
  const [contrato, setContrato] = useState<any>(null);
  const [cuenta, setCuenta] = useState<string>('');
  const [mensaje, setMensajeState] = useState<string>('');
  const [cargando, setCargando] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  const inicializar = async () => {
    try {
      setCargando(true);
      const { web3: w3, contrato: c } = await inicializarWeb3();
      setWeb3(w3);
      setContrato(c);
      
      const cuentaActual = await getCurrentAccount();
      setCuenta(cuentaActual);
      
      const mensajeActual = await getMensaje();
      setMensajeState(mensajeActual);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  const obtenerMensaje = async () => {
    try {
      setCargando(true);
      const mensajeActual = await getMensaje();
      setMensajeState(mensajeActual);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  const actualizarMensaje = async (nuevoMensaje: string) => {
    try {
      setCargando(true);
      await setMensaje(nuevoMensaje, cuenta);
      await obtenerMensaje();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    inicializar();
  }, []);

  return (
    <ContractContext.Provider value={{
      web3,
      contrato,
      cuenta,
      mensaje,
      cargando,
      error,
      inicializarWeb3: inicializar,
      getMensaje: obtenerMensaje,
      setMensaje: actualizarMensaje
    }}>
      {children}
    </ContractContext.Provider>
  );
};

export const useContract = () => {
  const context = useContext(ContractContext);
  if (context === undefined) {
    throw new Error('useContract debe usarse dentro de un ContractProvider');
  }
  return context;
};