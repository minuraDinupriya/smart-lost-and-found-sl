import { Link } from 'react-router-dom';
import { FileText, Search, Trash2, Archive, RefreshCw, Eye, Tag, ChevronLeft, ChevronRight } from 'lucide-react';
import api from '../../../services/api';
import type { useAdminPosts } from '../hooks/useAdminPosts';

type Props = ReturnType<typeof useAdminPosts>;

export default function AdminPosts({
  items, itemsLoading, itemSearch, setItemSearch,
  itemTypeFilter, setItemTypeFilter, itemStatusFilter, setItemStatusFilter,
  itemArchiveFilter, setItemArchiveFilter, itemPage, setItemPage,
  itemTotalPages, itemTotalCount, searchItems, handleDeletePost,
  handleUpdateStatus, handleToggleArchive,
}: Props) {
  return (
    <div className="space-y-6">
      {/* Controls Bar */}
      <div className="bg-white dark:bg-slate-800 p-4 sm:p-5 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
          {/* Search Bar */}
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-gray-400 dark:text-slate-400" />
            <input
              type="text"
              placeholder="Search posts..."
              value={itemSearch}
              onChange={(e) => setItemSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && searchItems()}
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-700/20"
            />
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-2.5 w-full md:w-auto items-center">
            <select
              value={itemTypeFilter}
              onChange={(e) => {
                setItemTypeFilter(e.target.value);
                setItemPage(1);
              }}
              className="bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-600 text-xs font-semibold text-gray-700 dark:text-gray-300 px-3 py-2.5 rounded-xl focus:outline-none"
            >
              <option value="ALL">All Types</option>
              <option value="LOST">Lost Only</option>
              <option value="FOUND">Found Only</option>
              <option value="SMART_TAG">Smart Tags Only</option>
            </select>

            <select
              value={itemStatusFilter}
              onChange={(e) => {
                setItemStatusFilter(e.target.value);
                setItemPage(1);
              }}
              className="bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-600 text-xs font-semibold text-gray-700 dark:text-gray-300 px-3 py-2.5 rounded-xl focus:outline-none"
            >
              <option value="ALL">All Statuses</option>
              <option value="Available">Available</option>
              <option value="Pending Verification">Pending Verification</option>
              <option value="Claimed">Claimed</option>
              <option value="At Police Station">At Police Station</option>
            </select>

            <select
              value={itemArchiveFilter}
              onChange={(e) => {
                setItemArchiveFilter(e.target.value);
                setItemPage(1);
              }}
              className="bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-600 text-xs font-semibold text-gray-700 dark:text-gray-300 px-3 py-2.5 rounded-xl focus:outline-none"
            >
              <option value="ALL">All Archive States</option>
              <option value="active">Active Only</option>
              <option value="archived">Archived Only</option>
            </select>

            <button
              onClick={searchItems}
              className="bg-brand-700 text-white px-4 py-2.5 rounded-xl text-xs font-bold hover:bg-brand-800 transition"
            >
              Search
            </button>
          </div>
        </div>
      </div>

      {/* Posts Table */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-sm overflow-hidden">
        {itemsLoading ? (
          <div className="p-8 text-center text-gray-500 dark:text-gray-400 flex justify-center items-center space-x-2">
            <RefreshCw className="w-5 h-5 animate-spin text-brand-700 dark:text-brand-300" />
            <span>Loading system posts...</span>
          </div>
        ) : items.length === 0 ? (
          <div className="p-12 text-center text-gray-500 dark:text-gray-400 space-y-3">
            <FileText className="w-12 h-12 text-gray-300 mx-auto dark:text-slate-400" />
            <p className="font-semibold text-gray-700 dark:text-gray-300">No matching posts found.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 dark:bg-slate-900/80 border-b border-gray-100 dark:border-slate-700 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  <th className="py-3.5 px-4">Post Info</th>
                  <th className="py-3.5 px-4">Type / Category</th>
                  <th className="py-3.5 px-4">Location</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Author</th>
                  <th className="py-3.5 px-4 text-right">Admin Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-slate-700 text-sm">
                {items.map((item) => (
                  <tr key={item._id} className="hover:bg-gray-50 dark:hover:bg-slate-700 dark:bg-slate-900/50 transition">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center space-x-3">
                        {item.imageUrl ? (
                          <img
                            src={
                              item.imageUrl.startsWith('http')
                                ? item.imageUrl
                                : `${api.defaults.baseURL?.replace('/api', '') || 'http://localhost:5000'}${item.imageUrl}`
                            }
                            alt={item.title}
                            className="w-10 h-10 rounded-lg object-cover border border-gray-200 dark:border-slate-600"
                          />
                        ) : (
                          <div className="w-10 h-10 bg-gray-100 dark:bg-slate-800 rounded-lg flex items-center justify-center text-gray-400 dark:text-slate-400">
                            <Tag className="w-5 h-5" />
                          </div>
                        )}
                        <div>
                          <p className="font-bold text-gray-900 dark:text-gray-100 max-w-[200px] truncate">{item.title}</p>
                          <p className="text-xs text-gray-400 dark:text-slate-400">
                            {new Date(item.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="space-y-1">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                            item.type === 'LOST'
                              ? 'bg-amber-100 text-amber-800'
                              : item.type === 'FOUND'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-purple-100 text-purple-800'
                          }`}
                        >
                          {item.type}
                        </span>
                        <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">{item.category}</p>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <p className="text-xs font-semibold text-gray-700 dark:text-gray-300">{item.city || 'N/A'}</p>
                      <p className="text-xs text-gray-400 dark:text-slate-400">{item.district}</p>
                    </td>

                    <td className="py-3.5 px-4">
                      <select
                        value={item.status}
                        onChange={(e) => handleUpdateStatus(item._id, e.target.value)}
                        className="bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-600 text-xs font-semibold text-gray-700 dark:text-gray-300 px-2 py-1 rounded-lg focus:outline-none focus:ring-1 focus:ring-brand-700"
                      >
                        <option value="Available">Available</option>
                        <option value="Pending Verification">Pending Verification</option>
                        <option value="Claimed">Claimed</option>
                        <option value="At Police Station">At Police Station</option>
                      </select>
                      {item.archiveStatus === 'archived' && (
                        <span className="block mt-1 text-[10px] font-bold text-red-500 uppercase dark:text-red-300">
                          [Archived]
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      <p className="text-xs font-bold text-gray-800 dark:text-gray-200">
                        {item.createdBy?.username || 'Unknown'}
                      </p>
                      <span className="text-[10px] text-gray-500 dark:text-gray-400 capitalize">
                        {item.createdBy?.role || 'user'}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end space-x-1.5">
                        <Link
                          to={`/items/${item._id}`}
                          className="p-1.5 text-gray-500 dark:text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>

                        <button
                          onClick={() => handleToggleArchive(item._id, item.archiveStatus)}
                          className={`p-1.5 rounded-lg transition ${
                            item.archiveStatus === 'archived'
                              ? 'text-emerald-600 hover:bg-emerald-50'
                              : 'text-amber-600 hover:bg-amber-50'
                          }`}
                          title={item.archiveStatus === 'archived' ? 'Unarchive Post' : 'Archive Post'}
                        >
                          <Archive className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => handleDeletePost(item._id, item.title)}
                          className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition dark:text-red-300"
                          title="Delete / Remove Post"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {itemTotalPages > 1 && (
          <div className="p-4 border-t border-gray-100 dark:border-slate-700 flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
              Showing page {itemPage} of {itemTotalPages} ({itemTotalCount} total posts)
            </span>
            <div className="flex items-center space-x-2">
              <button
                disabled={itemPage === 1}
                onClick={() => setItemPage((p) => Math.max(1, p - 1))}
                className="p-2 border border-gray-200 dark:border-slate-600 rounded-lg text-gray-600 dark:text-gray-400 disabled:opacity-40 hover:bg-gray-50 dark:hover:bg-slate-700 dark:bg-slate-900"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                disabled={itemPage >= itemTotalPages}
                onClick={() => setItemPage((p) => p + 1)}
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
