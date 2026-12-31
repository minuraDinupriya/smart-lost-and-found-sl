import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { getAdminStats, AdminStats } from '../../../services/adminService';
import { ShieldAlert, LayoutDashboard, FileText, Users, RefreshCw, Shield } from 'lucide-react';
import PageNavigation from '../../../components/common/PageNavigation';
import { toast } from 'react-hot-toast';
import AdminOverview from '../components/AdminOverview';
import AdminPosts from '../components/AdminPosts';
import AdminUsers from '../components/AdminUsers';
import { useAdminPosts } from '../hooks/useAdminPosts';
import { useAdminUsers } from '../hooks/useAdminUsers';

const AdminDashboardPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Tab State
  const [activeTab, setActiveTab] = useState<'overview' | 'posts' | 'users'>('overview');

  // Stats State
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [statsLoading, setStatsLoading] = useState<boolean>(true);

  // Check admin authorization
  useEffect(() => {
    if (user && user.role !== 'admin') {
      toast.error('Access denied. Admin privileges required.');
      navigate('/');
    }
  }, [user, navigate]);

  // Fetch Stats
  const fetchStats = async () => {
    setStatsLoading(true);
    try {
      const data = await getAdminStats();
      setStats(data);
    } catch (error) {
      console.error('Failed to fetch admin stats:', error);
      toast.error('Failed to load system statistics.');
    } finally {
      setStatsLoading(false);
    }
  };

  // Keep each tab's filters and page when switching between views.
  const posts = useAdminPosts(fetchStats);
  const users = useAdminUsers(fetchStats, user?._id);
  const { fetchItems } = posts;
  const { fetchUsers } = users;

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchStats();
    }
  }, [user]);

  useEffect(() => {
    if (user?.role === 'admin' && activeTab === 'posts') {
      fetchItems();
    }
  }, [user, activeTab, fetchItems]);

  useEffect(() => {
    if (user?.role === 'admin' && activeTab === 'users') {
      fetchUsers();
    }
  }, [user, activeTab, fetchUsers]);

  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center">
        <ShieldAlert className="w-16 h-16 text-red-500 mb-4 dark:text-red-300" />
        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">Access Denied</h2>
        <p className="text-gray-600 dark:text-gray-400 mb-6">You must be logged in as an Administrator to view this page.</p>
        <Link to="/" className="bg-brand-700 text-white px-6 py-2.5 rounded-xl font-bold hover:bg-brand-800 transition">
          Return Home
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">
      <PageNavigation />
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-brand-700 via-[#900000] to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-white dark:bg-slate-800/5 skew-x-12 transform pointer-events-none" />
        <div className="relative z-10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <div className="inline-flex items-center space-x-2 bg-red-950/60 border border-red-500/30 text-red-200 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-2 dark:text-red-300">
              <Shield className="w-3.5 h-3.5" />
              <span>Admin Control Center</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight">System Administration</h1>
            <p className="text-red-100 text-sm mt-1 dark:text-red-300">
              Control posts, moderate content, monitor analytics, and manage user authorizations.
            </p>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={() => {
                fetchStats();
                if (activeTab === 'posts') fetchItems();
                if (activeTab === 'users') fetchUsers();
              }}
              className="flex items-center space-x-2 bg-white dark:bg-slate-800/10 hover:bg-white dark:bg-slate-800/20 text-white border border-white/20 px-4 py-2 rounded-xl text-sm font-semibold transition backdrop-blur-sm"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Refresh Data</span>
            </button>
          </div>
        </div>

        {/* Tab Selector */}
        <div className="flex items-center space-x-2 mt-6 border-t border-white/10 pt-4 overflow-x-auto">
          <button
            onClick={() => setActiveTab('overview')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-sm font-bold transition whitespace-nowrap ${
              activeTab === 'overview'
                ? 'bg-white dark:bg-slate-800 text-brand-700 shadow-md'
                : 'text-white/80 hover:bg-white dark:bg-slate-800/10'
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>Overview & Stats</span>
          </button>
          <button
            onClick={() => setActiveTab('posts')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-sm font-bold transition whitespace-nowrap ${
              activeTab === 'posts'
                ? 'bg-white dark:bg-slate-800 text-brand-700 shadow-md'
                : 'text-white/80 hover:bg-white dark:bg-slate-800/10'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Post Control & Moderation</span>
          </button>
          <button
            onClick={() => setActiveTab('users')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-sm font-bold transition whitespace-nowrap ${
              activeTab === 'users'
                ? 'bg-white dark:bg-slate-800 text-brand-700 shadow-md'
                : 'text-white/80 hover:bg-white dark:bg-slate-800/10'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>User Management</span>
          </button>
        </div>
      </div>

      {/* Tab 1: Overview */}
      {activeTab === 'overview' && (
        <AdminOverview stats={stats} statsLoading={statsLoading} setActiveTab={setActiveTab} />
      )}

      {/* Tab 2: Post Control & Moderation */}
      {activeTab === 'posts' && (
        <AdminPosts {...posts} />
      )}

      {/* Tab 3: User Management */}
      {activeTab === 'users' && (
        <AdminUsers {...users} currentUserId={user._id} />
      )}
    </div>
  );
};

export default AdminDashboardPage;
