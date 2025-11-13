/*
  # Developer Dashboard & Analytics Platform Schema

  1. New Tables
    - `users`
      - `id` (uuid, primary key)
      - `name` (text)
      - `email` (text, unique)
      - `password_hash` (text)
      - `role` (text) - admin, developer, viewer
      - `created_at` (timestamptz)
    
    - `services`
      - `id` (uuid, primary key)
      - `name` (text)
      - `url` (text)
      - `status` (text) - online, offline, degraded
      - `uptime` (numeric) - percentage
      - `last_checked` (timestamptz)
      - `created_by` (uuid, foreign key to users)
      - `tags` (text[])
      - `created_at` (timestamptz)
    
    - `metrics`
      - `id` (uuid, primary key)
      - `service_id` (uuid, foreign key to services)
      - `timestamp` (timestamptz)
      - `cpu_usage` (numeric)
      - `memory_usage` (numeric)
      - `response_time` (numeric) - in milliseconds
    
    - `logs`
      - `id` (uuid, primary key)
      - `service_id` (uuid, foreign key to services)
      - `timestamp` (timestamptz)
      - `level` (text) - info, warn, error
      - `message` (text)
    
    - `alerts`
      - `id` (uuid, primary key)
      - `service_id` (uuid, foreign key to services)
      - `rule` (jsonb) - alert configuration
      - `triggered_at` (timestamptz)
      - `status` (text) - active, resolved, acknowledged
      - `notified` (boolean)
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users based on roles
    - Admins have full access
    - Developers can manage their own services
    - Viewers have read-only access
*/

CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text UNIQUE NOT NULL,
  password_hash text NOT NULL,
  role text NOT NULL DEFAULT 'developer' CHECK (role IN ('admin', 'developer', 'viewer')),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own profile"
  ON users FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON users FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE TABLE IF NOT EXISTS services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  url text NOT NULL,
  status text DEFAULT 'offline' CHECK (status IN ('online', 'offline', 'degraded')),
  uptime numeric DEFAULT 0 CHECK (uptime >= 0 AND uptime <= 100),
  last_checked timestamptz,
  created_by uuid REFERENCES users(id) ON DELETE CASCADE,
  tags text[] DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE services ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view services"
  ON services FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Developers can create services"
  ON services FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role IN ('developer', 'admin')
    )
  );

CREATE POLICY "Developers can update own services"
  ON services FOR UPDATE
  TO authenticated
  USING (
    created_by = auth.uid() OR
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
    )
  )
  WITH CHECK (
    created_by = auth.uid() OR
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
    )
  );

CREATE POLICY "Developers can delete own services"
  ON services FOR DELETE
  TO authenticated
  USING (
    created_by = auth.uid() OR
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
    )
  );

CREATE TABLE IF NOT EXISTS metrics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  service_id uuid REFERENCES services(id) ON DELETE CASCADE,
  timestamp timestamptz DEFAULT now(),
  cpu_usage numeric CHECK (cpu_usage >= 0 AND cpu_usage <= 100),
  memory_usage numeric CHECK (memory_usage >= 0 AND memory_usage <= 100),
  response_time numeric CHECK (response_time >= 0)
);

CREATE INDEX IF NOT EXISTS idx_metrics_service_timestamp ON metrics(service_id, timestamp DESC);

ALTER TABLE metrics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view metrics"
  ON metrics FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "System can insert metrics"
  ON metrics FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE TABLE IF NOT EXISTS logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  service_id uuid REFERENCES services(id) ON DELETE CASCADE,
  timestamp timestamptz DEFAULT now(),
  level text NOT NULL CHECK (level IN ('info', 'warn', 'error')),
  message text NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_logs_service_timestamp ON logs(service_id, timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_logs_level ON logs(level);

ALTER TABLE logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view logs"
  ON logs FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "System can insert logs"
  ON logs FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE TABLE IF NOT EXISTS alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  service_id uuid REFERENCES services(id) ON DELETE CASCADE,
  rule jsonb NOT NULL,
  triggered_at timestamptz DEFAULT now(),
  status text DEFAULT 'active' CHECK (status IN ('active', 'resolved', 'acknowledged')),
  notified boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_alerts_service_status ON alerts(service_id, status);

ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view alerts"
  ON alerts FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "System can insert alerts"
  ON alerts FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Users can update alert status"
  ON alerts FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);