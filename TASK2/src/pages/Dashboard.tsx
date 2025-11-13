import { useState } from 'react';
import { motion } from 'framer-motion';
import { Activity, Server, Clock, TrendingUp } from 'lucide-react';
import { useServices } from '../hooks/useServices';
import { useMetrics } from '../hooks/useMetrics';
import { useAlerts } from '../hooks/useAlerts';
import StatCard from '../components/Dashboard/StatCard';
import MetricsChart from '../components/Dashboard/MetricsChart';
import ServicesList from '../components/Dashboard/ServicesList';
import LogsViewer from '../components/Dashboard/LogsViewer';
import AlertsPanel from '../components/Dashboard/AlertsPanel';
import ServiceModal from '../components/Modals/ServiceModal';
import AnalyticsView from '../components/Analytics/AnalyticsView';
import Sidebar from '../components/Layout/Sidebar';
import { useAuth } from '../contexts/AuthContext';
import { Service } from '../lib/supabase';

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [serviceModalOpen, setServiceModalOpen] = useState(false);
  const [selectedService, setSelectedService] = useState<Service | undefined>();
  const { user } = useAuth();
  const { services, addService, updateService, deleteService } = useServices();
  const { metrics } = useMetrics();
  const { alerts } = useAlerts();

  const canManage = user?.role === 'admin' || user?.role === 'developer';

  const onlineServices = services.filter(s => s.status === 'online').length;
  const avgUptime = services.length > 0
    ? services.reduce((acc, s) => acc + s.uptime, 0) / services.length
    : 0;

  const recentMetrics = metrics.slice(-20);
  const avgResponseTime = recentMetrics.length > 0
    ? recentMetrics.reduce((acc, m) => acc + m.response_time, 0) / recentMetrics.length
    : 0;

  const activeAlerts = alerts.filter(a => a.status === 'active').length;

  const handleAddService = () => {
    setSelectedService(undefined);
    setServiceModalOpen(true);
  };

  const handleEditService = (service: Service) => {
    setSelectedService(service);
    setServiceModalOpen(true);
  };

  const handleDeleteService = async (id: string) => {
    if (confirm('Are you sure you want to delete this service?')) {
      await deleteService(id);
    }
  };

  const handleServiceSubmit = async (data: Partial<Service>) => {
    if (selectedService) {
      await updateService(selectedService.id, data);
    } else {
      await addService(data as any);
    }
  };

  return (
    <div className="flex h-screen bg-gray-950">
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />

      <main className="flex-1 overflow-y-auto">
        <div className="max-w-7xl mx-auto p-8">
          {activeTab === 'dashboard' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-6"
            >
              <div>
                <h1 className="text-3xl font-bold text-white mb-2">Dashboard</h1>
                <p className="text-gray-400">Welcome back, {user?.name}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                  title="Online Services"
                  value={`${onlineServices}/${services.length}`}
                  icon={Server}
                  color="#06b6d4"
                />
                <StatCard
                  title="Average Uptime"
                  value={`${avgUptime.toFixed(2)}%`}
                  icon={TrendingUp}
                  color="#10b981"
                />
                <StatCard
                  title="Avg Response Time"
                  value={`${avgResponseTime.toFixed(0)}ms`}
                  icon={Clock}
                  color="#8b5cf6"
                />
                <StatCard
                  title="Active Alerts"
                  value={activeAlerts}
                  icon={Activity}
                  color="#ef4444"
                />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <MetricsChart
                  metrics={recentMetrics}
                  metricType="cpu_usage"
                  title="CPU Usage"
                  color="#06b6d4"
                />
                <MetricsChart
                  metrics={recentMetrics}
                  metricType="memory_usage"
                  title="Memory Usage"
                  color="#8b5cf6"
                />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <ServicesList
                  services={services.slice(0, 5)}
                  onAdd={handleAddService}
                  onEdit={handleEditService}
                  onDelete={handleDeleteService}
                  canManage={canManage}
                />
                <AlertsPanel />
              </div>
            </motion.div>
          )}

          {activeTab === 'services' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-6"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold text-white mb-2">Services</h1>
                  <p className="text-gray-400">Manage your monitored services</p>
                </div>
              </div>
              <ServicesList
                services={services}
                onAdd={handleAddService}
                onEdit={handleEditService}
                onDelete={handleDeleteService}
                canManage={canManage}
              />
            </motion.div>
          )}

          {activeTab === 'logs' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-6"
            >
              <div>
                <h1 className="text-3xl font-bold text-white mb-2">Logs</h1>
                <p className="text-gray-400">Real-time log streaming</p>
              </div>
              <LogsViewer />
            </motion.div>
          )}

          {activeTab === 'alerts' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-6"
            >
              <div>
                <h1 className="text-3xl font-bold text-white mb-2">Alerts</h1>
                <p className="text-gray-400">Manage and configure alerts</p>
              </div>
              <AlertsPanel />
            </motion.div>
          )}

          {activeTab === 'analytics' && <AnalyticsView />}
        </div>
      </main>

      <ServiceModal
        isOpen={serviceModalOpen}
        onClose={() => setServiceModalOpen(false)}
        onSubmit={handleServiceSubmit}
        service={selectedService}
      />
    </div>
  );
}