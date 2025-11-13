import { motion } from 'framer-motion';
import { LayoutDashboard, Server, FileText, AlertTriangle, BarChart3, LogOut, Menu } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';

type Props = {
  activeTab: string;
  onTabChange: (tab: string) => void;
};

export default function Sidebar({ activeTab, onTabChange }: Props) {
  const [collapsed, setCollapsed] = useState(false);
  const { user, signOut } = useAuth();

  const menuItems = [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { id: 'services', icon: Server, label: 'Services' },
    { id: 'logs', icon: FileText, label: 'Logs' },
    { id: 'alerts', icon: AlertTriangle, label: 'Alerts' },
    { id: 'analytics', icon: BarChart3, label: 'Analytics' },
  ];

  return (
    <motion.div
      initial={false}
      animate={{ width: collapsed ? 80 : 256 }}
      className="bg-gray-900 border-r border-gray-800 flex flex-col h-screen"
    >
      <div className="p-6 border-b border-gray-800 flex items-center justify-between">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-lg" />
            <span className="text-white font-bold text-lg">DevMonitor</span>
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onTabChange(item.id)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
              activeTab === item.id
                ? 'bg-gradient-to-r from-cyan-500/20 to-blue-600/20 text-cyan-400 border border-cyan-500/50'
                : 'text-gray-400 hover:text-white hover:bg-gray-800'
            }`}
          >
            <item.icon className="w-5 h-5 flex-shrink-0" />
            {!collapsed && <span className="font-medium">{item.label}</span>}
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-gray-800">
        <div className={`mb-4 ${collapsed ? 'hidden' : 'block'}`}>
          <div className="bg-gray-800 rounded-lg p-3">
            <p className="text-white font-medium text-sm">{user?.name}</p>
            <p className="text-gray-400 text-xs">{user?.email}</p>
            <span className="inline-block mt-2 px-2 py-1 bg-cyan-500/20 text-cyan-400 text-xs rounded">
              {user?.role}
            </span>
          </div>
        </div>
        <button
          onClick={signOut}
          className="w-full flex items-center gap-3 px-4 py-3 text-gray-400 hover:text-red-400 hover:bg-gray-800 rounded-lg transition-colors"
        >
          <LogOut className="w-5 h-5 flex-shrink-0" />
          {!collapsed && <span className="font-medium">Sign Out</span>}
        </button>
      </div>
    </motion.div>
  );
}