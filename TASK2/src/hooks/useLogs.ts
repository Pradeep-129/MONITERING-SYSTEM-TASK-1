import { useState, useEffect } from 'react';
import { supabase, Log } from '../lib/supabase';

export function useLogs(serviceId?: string, levelFilter?: 'info' | 'warn' | 'error') {
  const [logs, setLogs] = useState<Log[]>([]);
  const [loading, setLoading] = useState(true);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    fetchLogs();

    const channel = supabase
      .channel('logs-changes')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'logs' }, (payload) => {
        if (!isPaused) {
          setLogs((prev) => [payload.new as Log, ...prev].slice(0, 100));
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [serviceId, levelFilter, isPaused]);

  async function fetchLogs() {
    try {
      let query = supabase
        .from('logs')
        .select('*')
        .order('timestamp', { ascending: false })
        .limit(100);

      if (serviceId) {
        query = query.eq('service_id', serviceId);
      }

      if (levelFilter) {
        query = query.eq('level', levelFilter);
      }

      const { data } = await query;
      setLogs(data || []);
    } catch (err) {
      console.error('Error fetching logs:', err);
    } finally {
      setLoading(false);
    }
  }

  function exportToCSV() {
    const headers = ['Timestamp', 'Level', 'Message'];
    const rows = logs.map(log => [
      new Date(log.timestamp).toLocaleString(),
      log.level,
      log.message,
    ]);

    const csv = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(',')),
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `logs-${new Date().toISOString()}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  return {
    logs,
    loading,
    isPaused,
    togglePause: () => setIsPaused(!isPaused),
    exportToCSV,
    refresh: fetchLogs,
  };
}