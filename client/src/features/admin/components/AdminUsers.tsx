import { Users, Search, Trash2, RefreshCw, Shield, Building, ChevronLeft, ChevronRight, Award } from 'lucide-react';
import api from '../../../services/api';
import type { useAdminUsers } from '../hooks/useAdminUsers';

type Props = ReturnType<typeof useAdminUsers> & { currentUserId?: string };

export default function AdminUsers({
  users, usersLoading, userSearch, setUserSearch,
  userRoleFilter, setUserRoleFilter, userPage, setUserPage,
  userTotalPages, userTotalCount, searchUsers, handleChangeRole,
  handleDeleteUser,
  currentUserId,
}: Props) {
  return (
    <div className="space-y-6">
      {/* User Controls */}
      <div className="bg-white dark:bg-slate-800 p-4 sm:p-5 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
          {/* Search Bar */}
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-gray-400 dark:text-slate-400" />
            <input
              type="text"
              placeholder="Search user by name or email..."
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && searchUsers()}
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-700/20"
            />
          </div>

          {/* Role Filter */}
          <div className="flex gap-2.5 w-full md:w-auto items-center">
            <select
              value={userRoleFilter}
              onChange={(e) => {
                setUserRoleFilter(e.target.value);
                setUserPage(1);
              }}
              className="bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-600 text-xs font-semibold text-gray-700 dark:text-gray-300 px-3 py-2.5 rounded-xl focus:outline-none"
            >
              <option value="ALL">All Roles</option>
              <option value="user">Regular Users</option>
              <option value="police">Police Stations</option>
              <option value="admin">Administrators</option>
            </select>

            <button
              onClick={searchUsers}
              className="bg-brand-700 text-white px-4 py-2.5 rounded-xl text-xs font-bold hover:bg-brand-800 transition"
            >
              Filter Users
            </button>
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-sm overflow-hidden">
        {usersLoading ? (
          <div className="p-8 text-center text-gray-500 dark:text-gray-400 flex justify-center items-center space-x-2">
            <RefreshCw className="w-5 h-5 animate-spin text-brand-700 dark:text-brand-300" />
            <span>Loading registered users...</span>
          </div>
        ) : users.length === 0 ? (
          <div className="p-12 text-center text-gray-500 dark:text-gray-400 space-y-3">
            <Users className="w-12 h-12 text-gray-300 mx-auto dark:text-slate-400" />
            <p className="font-semibold text-gray-700 dark:text-gray-300">No users found.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 dark:bg-slate-900/80 border-b border-gray-100 dark:border-slate-700 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  <th className="py-3.5 px-4">User</th>
                  <th className="py-3.5 px-4">Role</th>
                  <th className="py-3.5 px-4">Station / Detail</th>
                  <th className="py-3.5 px-4">Karma Score</th>
                  <th className="py-3.5 px-4">Joined Date</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-slate-700 text-sm">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-gray-50 dark:hover:bg-slate-700 dark:bg-slate-900/50 transition">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center space-x-3">
                        {u.profilePicture ? (
                          <img
                            src={
                              u.profilePicture.startsWith('http')
                                ? u.profilePicture
                                : `${api.defaults.baseURL?.replace('/api', '') || 'http://localhost:5000'}${u.profilePicture}`
                            }
                            alt={u.username}
                            className="w-9 h-9 rounded-full object-cover border border-gray-200 dark:border-slate-600"
                          />
                        ) : (
                          <div className="w-9 h-9 bg-brand-700 text-white rounded-full flex items-center justify-center font-bold text-sm">
                            {u.username.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <div>
                          <p className="font-bold text-gray-900 dark:text-gray-100">{u.username}</p>
                          <p className="text-xs text-gray-400 dark:text-slate-400">{u.email || 'No email registered'}</p>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                          u.role === 'admin'
                            ? 'bg-red-100 text-red-800'
                            : u.role === 'police'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-gray-100 dark:bg-slate-800 text-gray-800 dark:text-gray-200'
                        }`}
                      >
                        {u.role === 'admin' && <Shield className="w-3 h-3 mr-1" />}
                        {u.role === 'police' && <Building className="w-3 h-3 mr-1" />}
                        <span>{u.role}</span>
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-xs font-medium text-gray-600 dark:text-gray-400">
                      {u.role === 'police' ? u.policeStationName || 'Station Name Unset' : '-'}
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center space-x-1 bg-yellow-50 text-yellow-700 font-bold px-2.5 py-1 rounded-full text-xs border border-yellow-200 dark:bg-yellow-900/25 dark:text-yellow-300 dark:border-yellow-800">
                        <Award className="w-3.5 h-3.5" />
                        <span>{u.karmaPoints || 0} pts</span>
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-xs text-gray-500 dark:text-gray-400">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={() => handleChangeRole(u)}
                          className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg transition dark:bg-slate-700 dark:text-slate-300"
                        >
                          Edit Role
                        </button>

                        {u._id !== currentUserId && (
                          <button
                            onClick={() => handleDeleteUser(u)}
                            className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition dark:text-red-300"
                            title="Delete User Account"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* User Pagination */}
        {userTotalPages > 1 && (
          <div className="p-4 border-t border-gray-100 dark:border-slate-700 flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
              Showing page {userPage} of {userTotalPages} ({userTotalCount} total users)
            </span>
            <div className="flex items-center space-x-2">
              <button
                disabled={userPage === 1}
                onClick={() => setUserPage((p) => Math.max(1, p - 1))}
                className="p-2 border border-gray-200 dark:border-slate-600 rounded-lg text-gray-600 dark:text-gray-400 disabled:opacity-40 hover:bg-gray-50 dark:hover:bg-slate-700 dark:bg-slate-900"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                disabled={userPage >= userTotalPages}
                onClick={() => setUserPage((p) => p + 1)}
                className="p-2 border border-gray-200 dark:border-slate-600 rounded-lg text-gray-600 dark:text-gray-400 disabled:opacity-40 hover:bg-gray-50 dark:hover:bg-slate-700 dark:bg-slate-900"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
