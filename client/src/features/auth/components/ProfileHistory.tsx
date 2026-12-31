import { Award, Box, Check, Gift, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { HistoryTab, HistoryRecord } from '../hooks/useProfileHistory';

interface Props {
  tab: HistoryTab;
  records: HistoryRecord[];
  loading: boolean;
  openBank: () => void;
}

function Reward({ record, tab, openBank }: Pick<Props, 'tab' | 'openBank'> & { record: HistoryRecord }) {
  const navigate = useNavigate();
  const tip = record.tip;
  const paid = tip && (tip.paymentStatus === 'paid' || tip.paymentStatus === 'completed');

  if (paid) {
    if (tab === 'claimed') {
      return (
        <div className="inline-flex items-center space-x-1 bg-emerald-50 border border-emerald-200 text-emerald-700 px-3 py-1.5 rounded-xl font-bold dark:bg-emerald-900/25 dark:border-emerald-800 dark:text-emerald-300">
          <Check className="w-4 h-4" />
          <span>Tip Sent ✓ (Rs. {tip.amount})</span>
        </div>
      );
    }
    return tip.payoutStatus === 'completed' ? (
      <div className="inline-flex items-center space-x-1 bg-emerald-50 border border-emerald-200 text-emerald-700 px-3 py-1.5 rounded-xl font-bold text-xs dark:bg-emerald-900/25 dark:border-emerald-800 dark:text-emerald-300">
        <Check className="w-4 h-4" />
        <span>Paid to Bank ✓ (Rs. {tip.amount})</span>
      </div>
    ) : (
      <div className="inline-flex items-center space-x-1 bg-amber-50 border border-amber-200 text-amber-700 px-3 py-1.5 rounded-xl font-bold text-xs cursor-pointer hover:bg-amber-100 transition-colors dark:bg-amber-900/25 dark:border-amber-800 dark:text-amber-300" onClick={openBank}>
        <Award className="w-4 h-4 animate-pulse" />
        <span>Payout Pending (Add Bank)</span>
      </div>
    );
  }

  if (tab === 'returned') {
    return tip?.paymentStatus === 'skipped' ? (
      <span className="text-gray-400 font-bold italic text-xs dark:text-slate-400">No Tip</span>
    ) : (
      <span className="text-gray-400 font-bold text-xs dark:text-slate-400">Tip Pending</span>
    );
  }

  return tip?.paymentStatus === 'skipped' ? (
    <span className="text-gray-400 font-bold italic dark:text-slate-400">No Tip Given</span>
  ) : (
    <button
      onClick={() => navigate(`/tips/new/${record._id}`)}
      className="bg-brand-700 hover:bg-brand-800 text-white px-4 py-2 rounded-xl font-bold shadow-md transition-all text-xs inline-flex items-center space-x-1"
    >
      <Gift className="w-4 h-4" />
      <span>Give Tip</span>
    </button>
  );
}

export default function ProfileHistory({ tab, records, loading, openBank }: Props) {
  const claimed = tab === 'claimed';
  const Icon = claimed ? Box : Gift;
  return (
    <div>
      <h2 className="text-2xl font-black text-gray-900 dark:text-white mb-6">{claimed ? 'Claimed Item History' : 'Found & Returned History'}</h2>
      {loading ? (
        <div className="flex justify-center p-12"><Loader2 className="w-10 h-10 text-brand-700 animate-spin dark:text-brand-300" /></div>
      ) : records.length === 0 ? (
        <div className="text-center py-16 px-4 bg-gray-50 dark:bg-slate-900/50 rounded-2xl border border-gray-100 dark:border-slate-700">
          <Icon className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-gray-800 dark:text-white">{claimed ? 'No Claimed Items Yet' : 'No Returned Items Yet'}</h3>
          <p className="text-gray-500 dark:text-gray-400 mt-2">{claimed ? 'Items that you successfully recover will appear here.' : 'Items you successfully return to their owners will appear here.'}</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="border-b-2 border-gray-100 dark:border-slate-700 text-gray-500 dark:text-gray-400 text-sm">
                <th className="pb-4 font-bold">Item</th>
                <th className="pb-4 font-bold">{claimed ? 'Finder' : 'Owner'}</th>
                <th className="pb-4 font-bold">Date</th>
                <th className="pb-4 font-bold">Status</th>
                <th className="pb-4 font-bold text-right">{claimed ? 'Tip / Reward' : 'Reward'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-slate-700 text-sm">
              {records.map((record) => (
                <tr key={record._id} className="hover:bg-gray-50/50 dark:hover:bg-slate-700/50 transition-colors">
                  <td className="py-4">
                    <div className="font-bold text-gray-900 dark:text-white">{record.itemId?.title || 'Unknown Item'}</div>
                    <div className="text-gray-500 dark:text-gray-400 text-xs">{record.itemId?.category}</div>
                  </td>
                  <td className="py-4 font-medium text-gray-700 dark:text-gray-300">{(claimed ? record.finderId : record.ownerId)?.username}</td>
                  <td className="py-4 text-gray-500 dark:text-gray-400">{new Date(record.createdAt).toLocaleDateString()}</td>
                  <td className="py-4">
                    <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full font-bold text-xs uppercase tracking-wider dark:bg-green-900/25 dark:text-green-300">{record.status}</span>
                  </td>
                  <td className="py-4 text-right">
                    <Reward record={record} tab={tab} openBank={openBank} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
