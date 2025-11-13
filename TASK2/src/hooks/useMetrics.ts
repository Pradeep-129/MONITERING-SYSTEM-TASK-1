import { useState, useEffect } from 'react';
import { supabase, Metric } from '../lib/supabase';

export function useMetrics(serviceId?: string, timeRange: 'hour' | 'day' | 'week' = 'hour') {
  const [metrics, setMetrics] = useState<Metric[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMetrics();

    const interval = setInterval(fetchMetrics, 5000);

    const channel = supabase
      .channel('metrics-changes')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'metrics' }, () => {
        fetchMetrics();
      })
      .subscribe();

    return () => {
      clearInterval(interval);
      supabase.removeChannel(channel);
    };
  }, [serviceId, timeRange]);

  async function fetchMetrics() {
    try {
      const now = new Date();
      let startTime = new Date();

      switch (timeRange) {
        case 'hour':
          startTime = new Date(now.getTime() - 60 * 60 * 1000);
          break;
        case 'day':
          startTime = new Date(now.getTime() - 24 * 60 * 60 * 1000);
          break;
        case 'week':
          startTime = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          break;
      }

      let query = supabase
        .from('metrics')
        .select('*')
        .gte('timestamp', startTime.toISOString())
        .order('timestamp', { ascending: true });

      if (serviceId) {
        query = query.eq('service_id', serviceId);
      }

      const { data } = await query;
      setMetrics(data || []);
    } catch (err) {
      console.error('Error fetching metrics:', err);
    } finally {
      setLoading(false);
    }
  }

  return { metrics, loading, refresh: fetchMetrics };
}