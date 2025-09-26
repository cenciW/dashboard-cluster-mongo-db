export interface Log {
  id: string;
  message: string;
  level: "info" | "warn" | "error" | "debug";
  createdAt: Date; // Backend usa createdAt
  source?: string;
  metadata?: Record<string, any>;
}

export interface NodeStatus {
  name: string;
  state: string; // Backend retorna 'state' (PRIMARY, SECONDARY, etc)
  health: string; // Backend retorna 'UP' ou 'DOWN' como string
  uptime: number;
  isPrimary: boolean;
  isSecondary: boolean;
  lastHeartbeat?: Date;
}

export interface ClusterStatus {
  status: string; // 'OK' ou 'ERROR'
  members: NodeStatus[]; // Backend retorna 'members'
  setName: string;
  setVersion: number;
  primaryMember: string;
  secondaryCount: number;
  totalMembers: number;
  timestamp: Date; // Backend usa 'timestamp'
  error?: string;
  details?: string;
}

export interface LogFilters {
  level?: string;
  source?: string;
  startDate?: Date;
  endDate?: Date;
  search?: string;
  page?: number;
  limit?: number;
}

export interface LogResponse {
  data: Log[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}
