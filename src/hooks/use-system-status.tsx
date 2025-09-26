"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { clusterApi } from "@/services/api";
import { ClusterStatus } from "@/types";

interface SystemStatusContextType {
  isOnline: boolean;
  clusterStatus: ClusterStatus | null;
  error: string | null;
  loading: boolean;
}

const SystemStatusContext = createContext<SystemStatusContextType>({
  isOnline: false,
  clusterStatus: null,
  error: null,
  loading: true,
});

export const useSystemStatus = () => {
  const context = useContext(SystemStatusContext);
  if (!context) {
    throw new Error(
      "O hook useSystemStatus deve ser usado dentro de um SystemStatusProvider"
    );
  }
  return context;
};

interface SystemStatusProviderProps {
  children: ReactNode;
}

export function SystemStatusProvider({ children }: SystemStatusProviderProps) {
  const [clusterStatus, setClusterStatus] = useState<ClusterStatus | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchStatus = async () => {
    try {
      // Timeout de 5 segundos para detecção rápida de offline
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(
          () => reject(new Error("Conexão perdida - Verificando novamente...")),
          5000
        )
      );

      const statusPromise = clusterApi.getClusterStatus();

      // Race entre a requisição e o timeout
      const status = (await Promise.race([
        statusPromise,
        timeoutPromise,
      ])) as ClusterStatus;

      setClusterStatus(status);
      setError(null);
    } catch (err: unknown) {
      let errorMessage = "Não foi possível conectar ao cluster";

      if (err instanceof Error) {
        if (err.message.includes("Conexão perdida")) {
          errorMessage = err.message;
        } else if (err.message.toLowerCase().includes("network")) {
          errorMessage = "Problema de rede - Verifique sua conexão";
        } else if (
          err.message.toLowerCase().includes("timeout") ||
          err.message.includes("Tempo limite") ||
          err.message.includes("8s excedido")
        ) {
          errorMessage = "Tempo de conexão esgotado";
        } else if (
          err.message.toLowerCase().includes("refused") ||
          err.message.toLowerCase().includes("econnrefused")
        ) {
          errorMessage = "Servidor não está disponível no momento";
        }
      }

      setError(errorMessage);
      setClusterStatus(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Timeout adicional para evitar loading infinito
    const maxLoadingTimeout = setTimeout(() => {
      if (loading) {
        setError("Conexão está demorando mais que o esperado...");
        setLoading(false);
      }
    }, 10000); // 10 segundos máximo de loading

    fetchStatus();

    // Atualizar status a cada 15 segundos (reduzido frequência para evitar spam)
    const interval = setInterval(fetchStatus, 15000);

    return () => {
      clearInterval(interval);
      clearTimeout(maxLoadingTimeout);
    };
  }, [loading]);

  // Determinar se o sistema está online
  const isOnline =
    !error &&
    clusterStatus !== null &&
    clusterStatus.members &&
    clusterStatus.members.length > 0 &&
    clusterStatus.members.some((member) => member.health === "UP");

  const value = {
    isOnline,
    clusterStatus,
    error,
    loading,
  };

  return (
    <SystemStatusContext.Provider value={value}>
      {children}
    </SystemStatusContext.Provider>
  );
}
