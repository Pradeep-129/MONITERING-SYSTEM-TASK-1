import { useState, useEffect } from 'react';
import { supabase, Alert } from '../lib/supabase';

export function useAlerts(serviceId?: string) {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAlerts();

    const channel = supabase
      .channel('alerts-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'alerts' }, () => {
        fetchAlerts();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [serviceId]);

  async function fetchAlerts() {
    try {
      let query = supabase
        .from('alerts')
        .select('*')
        .order('triggered_at', { ascending: false });

      if (serviceId) {
        query = query.eq('service_id', serviceId);
      }

      const { data } = await query;
      setAlerts(data || []);
    } catch (err) {
      console.error('Error fetching alerts:', err);
    } finally {
      setLoading(false);
    }
  }

  async function updateAlertStatus(id: string, status: 'active' | 'resolved' | 'acknowledged') {
    const { error } = await supabase
      .from('alerts')
      .update({ status })
      .eq('id', id);

    if (error) throw error;
    await fetchAlerts();
  }

  async function createAlert(alert: Omit<Alert, 'id' | 'triggered_at' | 'created_at' | 'notified'>) {
    const { error } = await supabase
      .from('alerts')
      .insert(alert);

    if (error) throw error;
    await fetchAlerts();
  }

  return {
    alerts,
    loading,
    updateAlertStatus,
    createAlert,
    refresh: fetchAlerts,
  };
}