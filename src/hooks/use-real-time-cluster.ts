'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { ClusterStatus } from '@/types';
import { clusterApi } from '@/services/api';

interface UseRealTimeClusterOptions {
  refreshInterval?: number;
  autoStart?: boolean;
  onError?: (error: Error) => void;
  onStatusChange?: (status: ClusterStatus) => void;
}

export function useRealTimeCluster({
  refreshInterval = 5000,
  autoStart = true,
  onError,
  onStatusChange,
}: UseRealTimeClusterOptions = {}) {
  const [status, setStatus] = useState<ClusterStatus | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPolling, setIsPolling] = useState(false);
  
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const fetchStatus = useCallback(async (signal?: AbortSignal) => {
    try {
      setError(null);
      const newStatus = await clusterApi.getClusterStatus();
      
      if (signal?.aborted) return;
      
      setStatus(newStatus);
      onStatusChange?.(newStatus);
    } catch (err) {
      if (signal?.aborted) return;
      
      const error = err instanceof Error ? err : new Error('Erro desconhecido');
      setError(error.message);
      onError?.(error);
    }
  }, [onError, onStatusChange]);

  const startPolling = useCallback(() => {
    if (isPolling) return;
    
    setIsPolling(true);
    setLoading(true);
    
    // Primeira requisição imediata
    abortControllerRef.current = new AbortController();
    fetchStatus(abortControllerRef.current.signal).finally(() => {
      setLoading(false);
    });
    
    // Configurar polling
    intervalRef.current = setInterval(() => {
      abortControllerRef.current?.abort();
      abortControllerRef.current = new AbortController();
      fetchStatus(abortControllerRef.current.signal);
    }, refreshInterval);
  }, [isPolling, refreshInterval, fetchStatus]);

  const stopPolling = useCallback(() => {
    setIsPolling(false);
    
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
  }, []);

  const refresh = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    
    abortControllerRef.current = new AbortController();
    setLoading(true);
    fetchStatus(abortControllerRef.current.signal).finally(() => {
      setLoading(false);
    });
  }, [fetchStatus]);

  // Auto-start polling
  useEffect(() => {
    if (autoStart) {
      startPolling();
    }
    
    return stopPolling;
  }, [autoStart, startPolling, stopPolling]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopPolling();
    };
  }, [stopPolling]);

  return {
    status,
    loading,
    error,
    isPolling,
    startPolling,
    stopPolling,
    refresh,
  };
}
