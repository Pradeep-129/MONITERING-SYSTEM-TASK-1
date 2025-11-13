import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseKey);

export type User = {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'developer' | 'viewer';
  created_at: string;
};

export type Service = {
  id: string;
  name: string;
  url: string;
  status: 'online' | 'offline' | 'degraded';
  uptime: number;
  last_checked: string | null;
  created_by: string;
  tags: string[];
  created_at: string;
};

export type Metric = {
  id: string;
  service_id: string;
  timestamp: string;
  cpu_usage: number;
  memory_usage: number;
  response_time: number;
};

export type Log = {
  id: string;
  service_id: string;
  timestamp: string;
  level: 'info' | 'warn' | 'error';
  message: string;
};

export type Alert = {
  id: string;
  service_id: string;
  rule: {
    metric: string;
    operator: string;
    threshold: number;
    duration?: number;
  };
  triggered_at: string;
  status: 'active' | 'resolved' | 'acknowledged';
  notified: boolean;
  created_at: string;
};
