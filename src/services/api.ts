import axios from "axios";
import { Log, ClusterStatus, LogFilters, LogResponse } from "@/types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3333";

// Interface para dados do backend
interface BackendLogData {
  id: string;
  message: string;
  level: "info" | "warn" | "error" | "debug";
  createdAt: string;
  source?: string;
  metadata?: Record<string, unknown>;
}

interface BackendMemberData {
  name: string;
  state: string;
  health: string;
  uptime: number;
  isPrimary: boolean;
  isSecondary: boolean;
  lastHeartbeat?: string;
}

interface BackendNodeHealth {
  name: string;
  health: string;
  uptime: number;
}

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 8000, // 8 segundos de timeout para todas as requisições
});

// Interceptor para traduzir mensagens de erro do Axios
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.code === "ECONNABORTED" && error.message.includes("timeout")) {
      error.message = "Tempo limite de 8s excedido";
    } else if (error.message.includes("timeout of")) {
      error.message = error.message.replace(
        /timeout of (\d+)ms exceeded/,
        "Tempo limite de 8s excedido"
      );
    }
    return Promise.reject(error);
  }
);

// Logs API
export const logsApi = {
  // Listar logs com filtros
  getLogs: async (filters?: LogFilters): Promise<Log[]> => {
    const params = new URLSearchParams();

    if (filters?.level) params.append("level", filters.level);
    if (filters?.source) params.append("source", filters.source);
    if (filters?.search) params.append("search", filters.search);
    if (filters?.startDate)
      params.append("startDate", filters.startDate.toISOString());
    if (filters?.endDate)
      params.append("endDate", filters.endDate.toISOString());
    if (filters?.page) params.append("page", filters.page.toString());
    if (filters?.limit) params.append("limit", filters.limit.toString());

    const url = `/api/logs?${params.toString()}`;
    const response = await api.get(url);
    const logResponse: LogResponse = response.data;

    return (logResponse.data as unknown as BackendLogData[]).map((log) => ({
      ...log,
      createdAt: new Date(log.createdAt),
    }));
  },

  // Criar novo log
  createLog: async (logData: Omit<Log, "id" | "createdAt">): Promise<Log> => {
    const response = await api.post("/api/logs", logData);
    return {
      ...response.data,
      createdAt: new Date(response.data.createdAt),
    };
  },

  // Atualizar log
  updateLog: async (
    id: string,
    logData: Partial<Omit<Log, "id" | "createdAt">>
  ): Promise<Log> => {
    const response = await api.put(`/api/logs/${id}`, logData);
    return {
      ...response.data,
      createdAt: new Date(response.data.createdAt),
    };
  },

  // Deletar log
  deleteLog: async (id: string): Promise<void> => {
    await api.delete(`/api/logs/${id}`);
  },

  // Obter log por ID
  getLogById: async (id: string): Promise<Log> => {
    const response = await api.get(`/api/logs/${id}`);
    return {
      ...response.data,
      createdAt: new Date(response.data.createdAt),
    };
  },
};

// Cluster API
export const clusterApi = {
  // Obter status do cluster
  getClusterStatus: async (): Promise<ClusterStatus> => {
    const response = await api.get("/api/cluster-status");

    // Trata erro do backend
    if (response.data.status === "ERROR") {
      throw new Error(response.data.details || "Cluster indisponível");
    }

    return {
      ...response.data,
      timestamp: new Date(response.data.timestamp),
      members: response.data.members
        ? response.data.members.map((member: BackendMemberData) => ({
            ...member,
            lastHeartbeat: member.lastHeartbeat
              ? new Date(member.lastHeartbeat)
              : undefined,
          }))
        : [],
    };
  },

  // Obter saúde individual dos nós
  getNodesHealth: async (): Promise<BackendNodeHealth[]> => {
    const response = await api.get("/api/nodes-health");
    return response.data;
  },
};

export default api;
