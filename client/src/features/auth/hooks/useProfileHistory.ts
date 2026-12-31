import { useEffect, useState } from 'react';
import api from '../../../services/api';

export type HistoryTab = 'claimed' | 'returned';
export type ProfileTab = 'profile' | 'bank' | HistoryTab;

export interface HistoryRecord {
  _id: string;
  createdAt: string;
  status: string;
  itemId?: { title: string; category: string };
  finderId?: { username: string };
  ownerId?: { username: string };
  tip?: { paymentStatus: string; payoutStatus?: string; amount: number };
}

const endpoints = { claimed: '/history/owner', returned: '/history/finder' };

export function useProfileHistory(tab: ProfileTab) {
  const [history, setHistory] = useState<Record<HistoryTab, HistoryRecord[]>>({ claimed: [], returned: [] });
  const [loading, setLoading] = useState(false);
  const records = tab === 'claimed' || tab === 'returned' ? history[tab] : [];

  useEffect(() => {
    if ((tab !== 'claimed' && tab !== 'returned') || records.length > 0) return;

    async function loadHistory(kind: HistoryTab) {
      setLoading(true);
      try {
        const { data } = await api.get<HistoryRecord[]>(endpoints[kind]);
        setHistory(previous => ({ ...previous, [kind]: data }));
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }
    void loadHistory(tab);
  }, [tab, records.length]);

  return { records, loading };
}
