"use client";

import { useSystemStatus } from "@/hooks/use-system-status";
import { AlertCircle, Loader2 } from "lucide-react";

export function SystemStatusIndicator() {
  const { isOnline, loading, error } = useSystemStatus();

  if (loading) {
    return (
      <div className="flex items-center space-x-1 text-sm text-gray-600">
        <Loader2 className="w-3 h-3 animate-spin" />
        <span>Verificando...</span>
      </div>
    );
  }

  if (error || !isOnline) {
    return (
      <div className="flex items-center space-x-1 text-sm text-red-600">
        <AlertCircle className="w-3 h-3" />
        <span>Sistema Offline</span>
      </div>
    );
  }

  return (
    <div className="flex items-center space-x-1 text-sm text-green-600">
      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
      <span>Sistema Online</span>
    </div>
  );
}
