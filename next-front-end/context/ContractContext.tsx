"use client";
import React, { createContext, useContext, useState } from "react";
import { ethers, type Contract } from "ethers";
import SwapEthArtifact from "../contracts/SwapEth.json";
import SwapPolygonArtifact from "../contracts/SwapPolygon.json";
import FakeMaticArtifact from "../contracts/FakeMatic.json";

export interface SwapItem {
  id: number;
  usuarioEth: string;
  usuarioPolygon: string;
  cantidadEth: number;
  cantidadMatic: number;
  usuarioEthDeposito: boolean;
  usuarioPolygonDeposito: boolean;
  completado: boolean;
}

export interface OfertaItem {
  id: number;
  creador: string;
  cantidadEth: number;
  cantidadMatic: number;
  depositado: boolean;
  aceptada: boolean;
  completada: boolean;
}

export interface Oferta {
  id: number;
  creador: string;
  cantidadEth: number; // en SwapEth
  cantidadMatic: number; // en SwapPolygon
  aceptada: boolean;
  completada: boolean;
}

interface ContractContextType {
  cuenta: string | null;
  error: string | null;
  inicializarWeb3: () => Promise<void>;

  // --- Swaps ---
  crearSwapEth: (usuarioPolygon: string, cantidadEth: number) => Promise<void>;
  depositarMatic: (id: number) => Promise<void>;
  getSwapsMerged: () => Promise<SwapItem[]>;

  // --- Ofertas ETH ---
  crearOfertaEth: (cantidadEth: number, cantidadMatic: number) => Promise<void>;
  getOfertasEth: () => Promise<Oferta[]>;
  getEthBalance: () => Promise<string>;

  // --- Ofertas Polygon ---
  aceptarOfertaPolygon: (ofertaId: number) => Promise<void>;
  getOfertasPolygon: () => Promise<Oferta[]>;

  // --- Fake MATIC ---
  balanceFakeMatic: () => Promise<string>;
  enviarFakeMatic: (to: string, amount: number) => Promise<void>;
}

const ContractContext = createContext<ContractContextType | null>(null);
export const useContract = () => {
  const context = useContext(ContractContext);
  if (!context)
    throw new Error("useContract must be used within a ContractProvider");
  return context;
};

export const ContractProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [cuenta, setCuenta] = useState<string | null>(null);
  const [provider, setProvider] = useState<ethers.BrowserProvider>();
  const [swapEthContract, setSwapEthContract] = useState<Contract>();
  const [swapPolygonContract, setSwapPolygonContract] = useState<Contract>();
  const [fakeMaticContract, setFakeMaticContract] = useState<Contract>();
  const [error, setError] = useState<string | null>(null);

  const inicializarWeb3 = async () => {
    try {
      if (!(window as any).ethereum) throw new Error("MetaMask no encontrado");
      const prov = new ethers.BrowserProvider((window as any).ethereum);
      setProvider(prov);

      const cuentas = await prov.send("eth_requestAccounts", []);
      setCuenta(cuentas[0]);

      const signer = await prov.getSigner();
      setSwapEthContract(
        new ethers.Contract(
          SwapEthArtifact.address,
          SwapEthArtifact.abi,
          signer
        )
      );
      setSwapPolygonContract(
        new ethers.Contract(
          SwapPolygonArtifact.address,
          SwapPolygonArtifact.abi,
          signer
        )
      );
      setFakeMaticContract(
        new ethers.Contract(
          FakeMaticArtifact.address,
          FakeMaticArtifact.abi,
          signer
        )
      );

      setError(null);
    } catch (err: any) {
      setError(err.message || String(err));
    }
  };

  const crearSwapEth = async (usuarioPolygon: string, cantidadEth: number) => {
    if (!swapEthContract) throw new Error("SwapEth no inicializado");
    const cantidadWei = ethers.parseEther(cantidadEth.toString());
    const tx = await swapEthContract.crearSwap(usuarioPolygon, cantidadWei, {
      value: cantidadWei,
    });
    await tx.wait();
  };

  const depositarMatic = async (id: number) => {
    if (!swapPolygonContract || !fakeMaticContract)
      throw new Error("Contratos no inicializados");
    const s = await swapPolygonContract.swaps(id);
    const cantidad = s.cantidadMatic;

    const txApprove = await fakeMaticContract.approve(
      swapPolygonContract.target,
      cantidad
    );
    await txApprove.wait();

    const txDeposit = await swapPolygonContract.depositarMatic(id);
    await txDeposit.wait();
  };

  const getSwapsMerged = async (): Promise<SwapItem[]> => {
    if (!swapEthContract || !swapPolygonContract) return [];

    try {
      const [totalEth, totalPoly] = await Promise.all([
        swapEthContract.getTotalSwaps(),
        swapPolygonContract.getTotalSwaps(),
      ]);

      const nEth = Number(totalEth);
      const nPoly = Number(totalPoly);
      const maxTotal = Math.max(nEth, nPoly);

      // 🔹 traemos en paralelo
      const ethSwaps = await Promise.all(
        Array.from({ length: nEth }, (_, i) =>
          swapEthContract.swaps(i).catch(() => null)
        )
      );
      const polySwaps = await Promise.all(
        Array.from({ length: nPoly }, (_, i) =>
          swapPolygonContract.swaps(i).catch(() => null)
        )
      );

      const merged: SwapItem[] = [];
      for (let i = 0; i < maxTotal; i++) {
        const ethSwap = i < nEth ? ethSwaps[i] : null;
        const polySwap = i < nPoly ? polySwaps[i] : null;

        const usuarioEth =
          ethSwap?.usuarioEth ?? polySwap?.usuarioEth ?? ethers.ZeroAddress;
        const usuarioPolygon =
          ethSwap?.usuarioPolygon ??
          polySwap?.usuarioPolygon ??
          ethers.ZeroAddress;

        const cantidadEth = ethSwap?.cantidadEth
          ? Number(ethers.formatEther(ethSwap.cantidadEth))
          : 0;
        const cantidadMatic = polySwap?.cantidadMatic
          ? Number(ethers.formatEther(polySwap.cantidadMatic))
          : 0;

        const usuarioEthDeposito = !!ethSwap?.usuarioEthDeposito;
        const usuarioPolygonDeposito = !!(
          ethSwap?.usuarioPolygonDeposito ?? polySwap?.usuarioPolygonDeposito
        );

        const completado = Boolean(
          (ethSwap && ethSwap.completado) || (polySwap && polySwap.completado)
        );

        merged.push({
          id: i,
          usuarioEth,
          usuarioPolygon,
          cantidadEth,
          cantidadMatic,
          usuarioEthDeposito,
          usuarioPolygonDeposito,
          completado,
        });
      }

      return merged;
    } catch (err) {
      console.error("Error en getSwapsMerged:", err);
      return [];
    }
  };

  const getOfertasMerged = async (): Promise<OfertaItem[]> => {
    if (!swapEthContract || !swapPolygonContract) return [];

    // Obtenemos ofertas de ambos contratos
    const [totalEth, totalPoly] = await Promise.all([
      swapEthContract.getTotalOfertas(),
      swapPolygonContract.getTotalOfertas(),
    ]);

    const nEth = Number(totalEth);
    const nPoly = Number(totalPoly);
    const maxTotal = Math.max(nEth, nPoly);

    const ethOfertas = await Promise.all(
      Array.from({ length: nEth }, (_, i) =>
        swapEthContract.ofertas(i).catch(() => null)
      )
    );
    const polyOfertas = await Promise.all(
      Array.from({ length: nPoly }, (_, i) =>
        swapPolygonContract.ofertas(i).catch(() => null)
      )
    );

    const merged: OfertaItem[] = [];
    for (let i = 0; i < maxTotal; i++) {
      const eth = i < nEth ? ethOfertas[i] : null;
      const poly = i < nPoly ? polyOfertas[i] : null;

      merged.push({
        id: i,
        creador: eth?.creador ?? poly?.creador ?? ethers.ZeroAddress,
        cantidadEth: eth
          ? Number(ethers.formatEther(eth.cantidadEth))
          : poly
          ? Number(ethers.formatEther(poly.cantidadEth))
          : 0,
        cantidadMatic: poly
          ? Number(ethers.formatEther(poly.cantidadMatic))
          : eth
          ? Number(ethers.formatEther(eth.cantidadMatic))
          : 0,
        depositado: !!(eth?.depositado ?? poly?.depositado),
        aceptada: !!(eth?.aceptada ?? poly?.aceptada),
        completada: !!(eth?.completada ?? poly?.completada),
      });
    }

    return merged;
  };

  // --- FakeMATIC ---
  const balanceFakeMatic = async (): Promise<string> => {
    if (!fakeMaticContract || !cuenta) return "0";
    const balance = await fakeMaticContract.balanceOf(cuenta);
    return ethers.formatEther(balance);
  };

  const enviarFakeMatic = async (to: string, amount: number) => {
    if (!fakeMaticContract) return;
    const tx = await fakeMaticContract.transfer(
      to,
      ethers.parseEther(amount.toString())
    );
    await tx.wait();
  };

  // --- Ofertas ETH ---
  const crearOfertaEth = async (cantidadEth: number, cantidadMatic: number) => {
    if (!swapEthContract) throw new Error("SwapEth no inicializado");

    const cantidadEthWei = ethers.parseEther(cantidadEth.toString());
    const cantidadMaticWei = ethers.parseEther(cantidadMatic.toString());

    const tx = await swapEthContract.crearOferta(
      cantidadMaticWei, // único parámetro que espera la función
      { value: cantidadEthWei } // overrides para enviar ETH
    );

    await tx.wait();
  };

  const getOfertasEth = async (): Promise<Oferta[]> => {
    if (!swapEthContract) return [];
    const total = Number(await swapEthContract.getTotalOfertas());
    const ofertas = await Promise.all(
      Array.from({ length: total }, (_, i) =>
        swapEthContract.ofertas(i).catch(() => null)
      )
    );
    return ofertas.filter(Boolean).map((o: any, i: number) => ({
      id: i,
      creador: o.creador,
      cantidadEth: Number(ethers.formatEther(o.cantidadEth)),
      cantidadMatic: Number(ethers.formatEther(o.cantidadMatic)),
      aceptada: o.aceptada,
      completada: o.completada,
    }));
  };

  const getEthBalance = async (): Promise<string> => {
    if (!provider || !cuenta) return "0";
    const balance = await provider.getBalance(cuenta);
    return ethers.formatEther(balance);
  };

  // --- Ofertas Polygon ---

  const aceptarOfertaPolygon = async (ofertaId: number) => {
    if (!swapPolygonContract || !fakeMaticContract || !cuenta)
      throw new Error("Contratos no inicializados");

    // Obtener la oferta para saber cuánto MATIC se debe aprobar
    const oferta = await swapPolygonContract.ofertas(ofertaId);

    // Aprobar al contrato SwapPolygon que tome los MATIC
    const txApprove = await fakeMaticContract.approve(
      swapPolygonContract.target,
      oferta.cantidadMaticDeseada
    );
    await txApprove.wait();

    // Ahora sí aceptar la oferta
    const tx = await swapPolygonContract.aceptarOferta(ofertaId);
    await tx.wait();
  };

  const getOfertasPolygon = async (): Promise<Oferta[]> => {
    console.log("Cuenta en getOfertasPolygon:"); // Verificamos el valor de cuenta
    if (!swapPolygonContract || !cuenta) return []; // agregamos la cuenta del usuario
    console.log("Cuenta easfasfasflygon:");
    // Pasamos la cuenta del usuario como parámetro
    const ofertasRaw = await swapPolygonContract.listarOfertasDisponibles();
    console.log(ofertasRaw);
    return ofertasRaw.map((o: any, i: number) => ({
      id: i,
      creador: o.creador,
      cantidadEth: o.cantidadEth
        ? Number(ethers.formatEther(o.cantidadEth))
        : 0,
      cantidadMatic: o.cantidadMaticDeseada
        ? Number(ethers.formatEther(o.cantidadMaticDeseada))
        : 0,
      aceptada: o.aceptante !== ethers.ZeroAddress,
      completada: !!o.completada,
    }));
  };

  return (
    <ContractContext.Provider
      value={{
        cuenta,
        error,
        inicializarWeb3,
        crearSwapEth,
        depositarMatic,
        crearOfertaEth,
        getSwapsMerged,
        getOfertasEth,
        aceptarOfertaPolygon,
        getOfertasPolygon,
        balanceFakeMatic,
        enviarFakeMatic,
        getEthBalance,
      }}
    >
      {children}
    </ContractContext.Provider>
  );
};
