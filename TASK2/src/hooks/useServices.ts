import { useState, useEffect } from 'react';
import { supabase, Service } from '../lib/supabase';

export function useServices() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchServices();

    const channel = supabase
      .channel('services-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'services' }, () => {
        fetchServices();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  async function fetchServices() {
    try {
      const { data, error: fetchError } = await supabase
        .from('services')
        .select('*')
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;
      setServices(data || []);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch services');
    } finally {
      setLoading(false);
    }
  }

  async function addService(service: Omit<Service, 'id' | 'created_at' | 'uptime' | 'last_checked' | 'status'>) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { error: insertError } = await supabase
      .from('services')
      .insert({
        ...service,
        created_by: user.id,
      });

    if (insertError) throw insertError;
    await fetchServices();
  }

  async function updateService(id: string, updates: Partial<Service>) {
    const { error: updateError } = await supabase
      .from('services')
      .update(updates)
      .eq('id', id);

    if (updateError) throw updateError;
    await fetchServices();
  }

  async function deleteService(id: string) {
    const { error: deleteError } = await supabase
      .from('services')
      .delete()
      .eq('id', id);

    if (deleteError) throw deleteError;
    await fetchServices();
  }

  return {
    services,
    loading,
    error,
    addService,
    updateService,
    deleteService,
    refresh: fetchServices,
  };
}