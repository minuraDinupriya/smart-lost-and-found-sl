import { FileText, Users, CheckCircle, UserCheck, Shield, Tag, TrendingUp } from 'lucide-react';
import type { AdminStats } from '../../../services/adminService';

interface Props {
  stats: AdminStats | null;
  statsLoading: boolean;
  setActiveTab: (tab: 'posts' | 'users') => void;
}

export default function AdminOverview({ stats, statsLoading, setActiveTab }: Props) {
  return (
    <div className="space-y-6">
      {statsLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-pulse">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i} className="h-28 bg-gray-200 rounded-2xl dark:bg-slate-700"></div>
          ))}
        </div>
      ) : stats ? (
        <>
          {/* Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-sm hover:shadow-md transition">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Total Items</p>
                  <h3 className="text-3xl font-extrabold text-gray-900 dark:text-gray-100 mt-1">{stats.totalItems}</h3>
                </div>
                <div className="p-3 bg-red-50 text-brand-700 rounded-xl dark:bg-red-900/25 dark:text-brand-300">
                  <FileText className="w-6 h-6" />
                </div>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-3 font-medium">
                <span className="text-emerald-600 font-bold dark:text-emerald-300">{stats.activeItems} Active</span> | {stats.totalItems - stats.activeItems} Archived
              </p>
            </div>

            <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-sm hover:shadow-md transition">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Claimed Posts</p>
                  <h3 className="text-3xl font-extrabold text-emerald-600 mt-1 dark:text-emerald-300">{stats.claimedItems}</h3>
                </div>
                <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl dark:bg-emerald-900/25 dark:text-emerald-300">
                  <CheckCircle className="w-6 h-6" />
                </div>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-3 font-medium">
                {stats.totalItems > 0
                  ? `${Math.round((stats.claimedItems / stats.totalItems) * 100)}% resolution rate`
                  : 'No items recorded'}
              </p>
            </div>

            <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-sm hover:shadow-md transition">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Lost / Found</p>
                  <h3 className="text-3xl font-extrabold text-amber-600 mt-1 dark:text-amber-300">
                    {stats.lostItems} <span className="text-xs text-gray-400 font-normal dark:text-slate-400">/ {stats.foundItems}</span>
                  </h3>
                </div>
                <div className="p-3 bg-amber-50 text-amber-600 rounded-xl dark:bg-amber-900/25 dark:text-amber-300">
                  <Tag className="w-6 h-6" />
                </div>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-3 font-medium">
                {stats.lostItems} Lost reports, {stats.foundItems} Found reports
              </p>
            </div>

            <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-sm hover:shadow-md transition">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Total Users</p>
                  <h3 className="text-3xl font-extrabold text-indigo-600 mt-1 dark:text-indigo-300">{stats.totalUsers}</h3>
                </div>
                <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl dark:bg-indigo-900/25 dark:text-indigo-300">
                  <Users className="w-6 h-6" />
                </div>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-3 font-medium">
                {stats.policeUsers} Police Stations | {stats.adminUsers} Admins
              </p>
            </div>
          </div>

          {/* Quick Actions Panel */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-sm">
              <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-4 flex items-center">
                <TrendingUp className="w-5 h-5 text-brand-700 mr-2 dark:text-brand-300" />
                System Status Distribution
              </h3>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm font-semibold mb-1">
                    <span className="text-gray-700 dark:text-gray-300">Lost Items Ratio</span>
                    <span className="text-gray-900 dark:text-gray-100">{stats.lostItems}</span>
                  </div>
                  <div className="w-full bg-gray-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
                    <div
                      className="bg-amber-500 h-full rounded-full"
                      style={{
                        width: `${stats.totalItems ? (stats.lostItems / stats.totalItems) * 100 : 0}%`,
                      }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-sm font-semibold mb-1">
                    <span className="text-gray-700 dark:text-gray-300">Found Items Ratio</span>
                    <span className="text-gray-900 dark:text-gray-100">{stats.foundItems}</span>
                  </div>
                  <div className="w-full bg-gray-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
                    <div
                      className="bg-emerald-500 h-full rounded-full"
                      style={{
                        width: `${stats.totalItems ? (stats.foundItems / stats.totalItems) * 100 : 0}%`,
                      }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-sm font-semibold mb-1">
                    <span className="text-gray-700 dark:text-gray-300">Smart Tags Active</span>
                    <span className="text-gray-900 dark:text-gray-100">{stats.smartTags}</span>
                  </div>
                  <div className="w-full bg-gray-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
                    <div
                      className="bg-purple-500 h-full rounded-full"
                      style={{
                        width: `${stats.totalItems ? (stats.smartTags / stats.totalItems) * 100 : 0}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-2 flex items-center">
                  <Shield className="w-5 h-5 text-brand-700 mr-2 dark:text-brand-300" />
                  Admin Quick Actions
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
                  Quickly navigate to post moderation or manage user role permissions.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  onClick={() => setActiveTab('posts')}
                  className="w-full flex items-center justify-center space-x-2 bg-brand-700 hover:bg-brand-800 text-white p-3 rounded-xl font-bold transition shadow-sm"
                >
                  <FileText className="w-4 h-4" />
                  <span>Moderate Posts</span>
                </button>
                <button
                  onClick={() => setActiveTab('users')}
                  className="w-full flex items-center justify-center space-x-2 bg-slate-900 hover:bg-slate-800 text-white p-3 rounded-xl font-bold transition shadow-sm"
                >
                  <UserCheck className="w-4 h-4" />
                  <span>Manage Users</span>
                </button>
              </div>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
