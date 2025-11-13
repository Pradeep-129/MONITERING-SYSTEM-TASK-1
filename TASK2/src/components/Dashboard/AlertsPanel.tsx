import { motion } from 'framer-motion';
import { AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import { Alert } from '../../lib/supabase';
import { useAlerts } from '../../hooks/useAlerts';

type Props = {
  serviceId?: string;
};

export default function AlertsPanel({ serviceId }: Props) {
  const { alerts, loading, updateAlertStatus } = useAlerts(serviceId);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <AlertTriangle className="w-5 h-5 text-red-400" />;
      case 'acknowledged':
        return <Clock className="w-5 h-5 text-yellow-400" />;
      case 'resolved':
        return <CheckCircle className="w-5 h-5 text-green-400" />;
      default:
        return null;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-red-500/10 border-red-500/50';
      case 'acknowledged':
        return 'bg-yellow-500/10 border-yellow-500/50';
      case 'resolved':
        return 'bg-green-500/10 border-green-500/50';
      default:
        return 'bg-gray-500/10 border-gray-500/50';
    }
  };

  const activeAlerts = alerts.filter((a) => a.status === 'active');

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <AlertTriangle className="w-6 h-6 text-cyan-400" />
          Alerts
          {activeAlerts.length > 0 && (
            <span className="px-2 py-1 bg-red-500/20 text-red-400 text-sm rounded-full">
              {activeAlerts.length}
            </span>
          )}
        </h2>
      </div>

      <div className="space-y-3">
        {loading ? (
          <div className="text-gray-400 text-center py-8">Loading alerts...</div>
        ) : alerts.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            <CheckCircle className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No alerts. Everything looks good!</p>
          </div>
        ) : (
          alerts.slice(0, 10).map((alert, index) => (
            <motion.div
              key={alert.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className={`border rounded-lg p-4 ${getStatusColor(alert.status)}`}
            >
              <div className="flex items-start gap-3">
                {getStatusIcon(alert.status)}
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-white font-semibold">
                      {alert.rule.metric} {alert.rule.operator} {alert.rule.threshold}
                      {alert.rule.metric.includes('usage') ? '%' : 'ms'}
                    </h3>
                    <span className="text-xs text-gray-400">
                      {new Date(alert.triggered_at).toLocaleString()}
                    </span>
                  </div>
                  {alert.rule.duration && (
                    <p className="text-sm text-gray-400 mb-2">
                      Duration: {alert.rule.duration} minutes
                    </p>
                  )}
                  <div className="flex gap-2">
                    {alert.status === 'active' && (
                      <>
                        <button
                          onClick={() => updateAlertStatus(alert.id, 'acknowledged')}
                          className="px-3 py-1 text-xs bg-yellow-500/20 text-yellow-400 rounded hover:bg-yellow-500/30 transition-colors"
                        >
                          Acknowledge
                        </button>
                        <button
                          onClick={() => updateAlertStatus(alert.id, 'resolved')}
                          className="px-3 py-1 text-xs bg-green-500/20 text-green-400 rounded hover:bg-green-500/30 transition-colors"
                        >
                          Resolve
                        </button>
                      </>
                    )}
                    {alert.status === 'acknowledged' && (
                      <button
                        onClick={() => updateAlertStatus(alert.id, 'resolved')}
                        className="px-3 py-1 text-xs bg-green-500/20 text-green-400 rounded hover:bg-green-500/30 transition-colors"
                      >
                        Resolve
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}