import { User, Check, Loader2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { ProfileEditor } from '../hooks/useProfileEditor';

function SaveButton({ isSubmitting, label }: { isSubmitting: boolean; label: string }) {
  return (
    <div className="flex justify-end pt-4 border-t border-gray-100 dark:border-slate-700">
      <button
        type="submit"
        disabled={isSubmitting}
        className="flex items-center justify-center space-x-2 bg-brand-700 hover:bg-brand-800 text-white font-extrabold px-8 py-3.5 rounded-2xl shadow-lg w-full sm:w-auto"
      >
        {isSubmitting ? <><Loader2 className="w-5 h-5 animate-spin" /><span>Saving...</span></> : <><Check className="w-5 h-5" /><span>{label}</span></>}
      </button>
    </div>
  );
}

export function PersonalForm({ username, setUsername, handleSubmit, isSubmitting }: ProfileEditor['personal']) {
  const { t } = useTranslation();
  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-xl mx-auto">
      <div>
        <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">{t('profile.username')}</label>
        <div className="relative">
          <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-gray-400 pointer-events-none dark:text-slate-400">
            <User className="w-5 h-5" />
          </span>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Enter your username"
            className="w-full pl-11 pr-4 py-3.5 bg-gray-50/50 dark:bg-slate-900/50 border border-gray-200 dark:border-slate-600 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-700/15 focus:border-brand-700 focus:bg-white dark:focus:bg-slate-900 transition-all font-medium text-gray-800 dark:text-gray-100"
            required
          />
        </div>
        <p className="text-xs text-gray-400 mt-2 font-medium dark:text-slate-400">{t('profile.usernameWarning')}</p>
      </div>
      <SaveButton isSubmitting={isSubmitting} label={t('profile.saveChanges')} />
    </form>
  );
}

interface BankFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}

function BankField({ id, label, value, onChange, placeholder }: BankFieldProps) {
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-sm font-bold text-gray-700 dark:text-gray-300">{label}</label>
      <input id={id}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-4 py-3 bg-gray-50/50 dark:bg-slate-900/50 border border-gray-200 dark:border-slate-600 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-700/15 focus:border-brand-700 focus:bg-white dark:focus:bg-slate-900 transition-all font-medium text-gray-800 dark:text-gray-100"
        required
      />
    </div>
  );
}

export function BankForm({
  bankName, setBankName, branchName, setBranchName, accountName, setAccountName,
  accountNumber, setAccountNumber, handleBankSubmit, isSubmitting,
}: ProfileEditor['bank']) {
  return (
    <form onSubmit={handleBankSubmit} className="space-y-6 max-w-xl mx-auto">
      <div>
        <p className="text-gray-500 dark:text-gray-400 font-medium mb-6 text-sm">
          If you successfully return a lost item, the owner has the option to send you a monetary reward. Add your bank account details here so that we can directly transfer any rewards you receive!
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <BankField id="profilepage-1" label="Bank Name" value={bankName} onChange={setBankName} placeholder="e.g. Commercial Bank" />
        <BankField id="profilepage-2" label="Branch" value={branchName} onChange={setBranchName} placeholder="e.g. Nugegoda" />
      </div>
      <BankField id="profilepage-3" label="Account Name" value={accountName} onChange={setAccountName} placeholder="e.g. J. Doe" />
      <BankField id="profilepage-4" label="Account Number" value={accountNumber} onChange={setAccountNumber} placeholder="e.g. 1029384756" />
      <SaveButton isSubmitting={isSubmitting} label="Save Bank Details" />
    </form>
  );
}
