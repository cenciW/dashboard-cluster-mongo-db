"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ClusterStatusComponent } from "@/components/cluster-status";
import { LogsManagement } from "@/components/logs-management";
import { SystemStatusIndicator } from "@/components/system-status-indicator";
import { SystemStatusCard } from "@/components/system-status-card";
import { FileText, Monitor, Server, Activity } from "lucide-react";

export default function Dashboard() {
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <div className="flex items-center justify-center w-8 h-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg">
                <Server className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-gray-900">
                  MongoCluster Dashboard
                </h1>
                <p className="text-sm text-gray-600">
                  Monitoramento de Cluster e Análise de Logs
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <SystemStatusIndicator />
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger
              value="overview"
              className="flex items-center space-x-2"
            >
              <Monitor className="w-4 h-4" />
              <span>Visão Geral</span>
            </TabsTrigger>
            <TabsTrigger
              value="cluster"
              className="flex items-center space-x-2"
            >
              <Activity className="w-4 h-4" />
              <span>Status do Cluster</span>
            </TabsTrigger>
            <TabsTrigger value="logs" className="flex items-center space-x-2">
              <FileText className="w-4 h-4" />
              <span>Logs</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <SystemStatusCard />
            </div>

            <ClusterStatusComponent refreshInterval={10000} />
          </TabsContent>

          <TabsContent value="cluster">
            <ClusterStatusComponent refreshInterval={5000} />
          </TabsContent>

          <TabsContent value="logs">
            <LogsManagement />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
