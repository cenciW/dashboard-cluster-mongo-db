"use client";

import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { clusterApi } from "@/services/api";
import { ClusterStatus, NodeStatus } from "@/types";
import {
  Activity,
  Database,
  Server,
  AlertCircle,
  CheckCircle,
  Clock,
  Crown,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";

interface ClusterStatusProps {
  refreshInterval?: number; // em milissegundos
}

export function ClusterStatusComponent({
  refreshInterval = 5000,
}: ClusterStatusProps) {
  const [clusterStatus, setClusterStatus] = useState<ClusterStatus | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchClusterStatus = async () => {
    try {
      const status = await clusterApi.getClusterStatus();
      setClusterStatus(status);
      setError(null);
    } catch (err: any) {
      setError(err.message || "Erro ao carregar status do cluster");
      console.error("Erro ao buscar status do cluster:", err);
      setClusterStatus(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClusterStatus();

    const interval = setInterval(fetchClusterStatus, refreshInterval);
    return () => clearInterval(interval);
  }, [refreshInterval]);

  const getStatusColor = (health: string) => {
    switch (health) {
      case "UP":
        return "bg-green-500";
      case "DOWN":
        return "bg-red-500";
      default:
        return "bg-gray-500";
    }
  };

  const getStatusBadgeVariant = (health: string) => {
    switch (health) {
      case "UP":
        return "default" as const;
      case "DOWN":
        return "destructive" as const;
      default:
        return "secondary" as const;
    }
  };

  const getRoleColor = (state: string) => {
    switch (state) {
      case "PRIMARY":
        return "text-blue-600 bg-blue-100";
      case "SECONDARY":
        return "text-green-600 bg-green-100";
      case "ARBITER":
        return "text-purple-600 bg-purple-100";
      default:
        return "text-gray-600 bg-gray-100";
    }
  };

  const getRoleIcon = (state: string) => {
    switch (state) {
      case "PRIMARY":
        return <Crown className="w-4 h-4" />;
      case "SECONDARY":
        return <Database className="w-4 h-4" />;
      case "ARBITER":
        return <Server className="w-4 h-4" />;
      default:
        return <AlertCircle className="w-4 h-4" />;
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="w-5 h-5" />
            Status do Cluster MongoDB
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center p-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  if (!clusterStatus || !clusterStatus.members) {
    return (
      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>Nenhum dado do cluster disponível</AlertDescription>
      </Alert>
    );
  }

  const healthyNodes = clusterStatus.members.filter(
    (m) => m.health === "UP"
  ).length;

  return (
    <div className="space-y-6">
      {/* Resumo do Cluster */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="w-5 h-5" />
            Status do Cluster MongoDB
          </CardTitle>
          <CardDescription>
            Última atualização:{" "}
            {formatDistanceToNow(clusterStatus.timestamp, {
              addSuffix: true,
              locale: ptBR,
            })}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center space-x-2">
              <Database className="w-5 h-5 text-blue-600" />
              <div>
                <p className="text-sm font-medium">Total de Nós</p>
                <p className="text-2xl font-bold">
                  {clusterStatus.totalMembers}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <CheckCircle className="w-5 h-5 text-green-600" />
              <div>
                <p className="text-sm font-medium">Nós Saudáveis</p>
                <p className="text-2xl font-bold text-green-600">
                  {healthyNodes}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <Crown className="w-5 h-5 text-blue-600" />
              <div>
                <p className="text-sm font-medium">Nó Primário</p>
                <p className="text-lg font-semibold text-blue-600">
                  {clusterStatus.primaryMember || "N/A"}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Lista de Nós */}
      <Card>
        <CardHeader>
          <CardTitle>Detalhes dos Nós</CardTitle>
          <CardDescription>
            Status detalhado de cada nó do cluster
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {clusterStatus.members.map((node) => (
              <NodeCard key={node.name} node={node} />
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

interface NodeCardProps {
  node: NodeStatus;
}

function NodeCard({ node }: NodeCardProps) {
  const getStatusColor = (health: string) => {
    switch (health) {
      case "UP":
        return "bg-green-500";
      case "DOWN":
        return "bg-red-500";
      default:
        return "bg-gray-500";
    }
  };

  const getStatusBadgeVariant = (health: string) => {
    switch (health) {
      case "UP":
        return "default" as const;
      case "DOWN":
        return "destructive" as const;
      default:
        return "secondary" as const;
    }
  };

  const getRoleColor = (state: string) => {
    switch (state) {
      case "PRIMARY":
        return "text-blue-600 bg-blue-100";
      case "SECONDARY":
        return "text-green-600 bg-green-100";
      case "ARBITER":
        return "text-purple-600 bg-purple-100";
      default:
        return "text-gray-600 bg-gray-100";
    }
  };

  const getRoleIcon = (state: string) => {
    switch (state) {
      case "PRIMARY":
        return <Crown className="w-4 h-4" />;
      case "SECONDARY":
        return <Database className="w-4 h-4" />;
      case "ARBITER":
        return <Server className="w-4 h-4" />;
      default:
        return <AlertCircle className="w-4 h-4" />;
    }
  };

  return (
    <div className="border rounded-lg p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div
            className={`w-3 h-3 rounded-full ${getStatusColor(node.health)}`}
          />
          <div>
            <h3 className="font-semibold">{node.name}</h3>
            <p className="text-sm text-gray-600">Status: {node.health}</p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <Badge variant={getStatusBadgeVariant(node.health)}>
            {node.health}
          </Badge>
          <Badge className={getRoleColor(node.state)} variant="outline">
            <div className="flex items-center space-x-1">
              {getRoleIcon(node.state)}
              <span>{node.state}</span>
            </div>
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
        <div>
          <span className="text-gray-500">Uptime:</span>
          <div className="flex items-center space-x-1">
            <Clock className="w-4 h-4" />
            <span className="font-medium">
              {Math.floor(node.uptime / 3600)}h{" "}
              {Math.floor((node.uptime % 3600) / 60)}m
            </span>
          </div>
        </div>

        {node.lastHeartbeat && (
          <div>
            <span className="text-gray-500">Último Heartbeat:</span>
            <span className="font-medium ml-1">
              {formatDistanceToNow(node.lastHeartbeat, {
                addSuffix: true,
                locale: ptBR,
              })}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
