"use client";

import { useSystemStatus } from "@/hooks/use-system-status";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Activity, AlertCircle, Loader2 } from "lucide-react";

export function SystemStatusCard() {
  const { isOnline, clusterStatus, loading, error } = useSystemStatus();

  const getStatusInfo = () => {
    if (loading) {
      return {
        status: "Verificando...",
        description: "Carregando status do cluster",
        color: "text-gray-600",
        icon: (
          <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
        ),
      };
    }

    if (error || !isOnline) {
      return {
        status: "Offline",
        description: error || "Cluster indisponível",
        color: "text-red-600",
        icon: <AlertCircle className="h-4 w-4 text-muted-foreground" />,
      };
    }

    if (!clusterStatus || !clusterStatus.members) {
      return {
        status: "Sem dados",
        description: "Nenhum dado disponível",
        color: "text-gray-600",
        icon: <AlertCircle className="h-4 w-4 text-muted-foreground" />,
      };
    }

    const healthyNodes = clusterStatus.members.filter(
      (m) => m.health === "UP"
    ).length;
    const totalNodes = clusterStatus.members.length;

    return {
      status: "Online",
      description: `${healthyNodes}/${totalNodes} nós funcionando`,
      color: healthyNodes === totalNodes ? "text-green-600" : "text-yellow-600",
      icon: <Activity className="h-4 w-4 text-muted-foreground" />,
    };
  };

  const statusInfo = getStatusInfo();

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">Status do Cluster</CardTitle>
        {statusInfo.icon}
      </CardHeader>
      <CardContent>
        <div className={`text-2xl font-bold ${statusInfo.color}`}>
          {statusInfo.status}
        </div>
        <p className="text-xs text-muted-foreground">
          {statusInfo.description}
        </p>
      </CardContent>
    </Card>
  );
}
