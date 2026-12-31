import { useTranslation } from 'react-i18next';
import api from '../../../services/api';
import { FileText, ShieldCheck } from 'lucide-react';

export default function ChatHeader({ itemId, receiverName }: { itemId: string; receiverName: string }) {
  const { t } = useTranslation();
  const downloadPolicePDF = async () => {
    try {
      // Trigger express PDF generation endpoint returning a Blob
      const response = await api.get(`/items/${itemId}/download-pdf`, { responseType: 'blob' });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Handover_Declaration_${itemId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Failed to download PDF', error);
    }
  };

  return (
    <div className="p-4 sm:p-5 border-b border-gray-100 dark:border-slate-700 flex justify-between items-center bg-gray-50 dark:bg-slate-900/50 rounded-t-2xl">
      <div className="flex items-center space-x-3">
        <div className="w-10 h-10 bg-brand-700 text-white rounded-full flex items-center justify-center font-bold text-lg shadow-sm">
          {receiverName ? receiverName.charAt(0).toUpperCase() : '?'}
        </div>
        <div>
          <h1 className="font-bold text-gray-900 dark:text-gray-100 leading-tight">
            {receiverName || 'Conversation'}
          </h1>
          <p className="text-xs text-emerald-600 font-medium flex items-center mt-0.5 dark:text-emerald-300">
            <ShieldCheck className="mr-1.5 h-3 w-3" />
            {t('recovery.privateConversation')}
          </p>
        </div>
      </div>

      <button
        onClick={downloadPolicePDF}
        aria-label="Download handover PDF"
        className="flex items-center space-x-2 bg-gray-900 text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-gray-800 transition-all shadow-sm"
      >
        <FileText className="w-4 h-4" />
        <span className="hidden sm:block">Export Police PDF</span>
      </button>
    </div>
  );
}
