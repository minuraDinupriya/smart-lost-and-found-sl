import { useRef, useState } from 'react';
import { isAxiosError } from 'axios';
import { ShieldCheck, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import api from '../../../services/api';
import Swal from 'sweetalert2';
import { motion } from 'framer-motion';
import Dialog from '../../../components/common/Dialog';
import type { ProofField } from '../conversation';

interface Props {
  itemId: string;
  proofs: ProofField[];
  open: boolean;
  onClose: () => void;
  onVerified: () => Promise<void>;
}

export default function OwnershipDialog({ itemId, proofs, open, onClose, onVerified }: Props) {
  const { t } = useTranslation();
  const [verificationInputs, setVerificationInputs] = useState<Record<string, string>>({});
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationError, setVerificationError] = useState('');
  const firstProofInput = useRef<HTMLInputElement>(null);

  function closeDialog() {
    setVerificationError('');
    onClose();
  }

  if (!open) return null;

  const handleVerifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setIsVerifying(true);
    setVerificationError('');
    try {
      const submittedProofs = proofs
        .map((p) => ({
          proofType: p.proofType,
          customLabel: p.customLabel,
          proofValue: verificationInputs[p._id] || '',
        }))
        .filter((proof) => proof.proofValue.trim());

      const { data } = await api.post(`/items/${itemId}/verify-ownership`, { submittedProofs });
      const { status, scorePercentage, verifiedCount, totalProofs } = data;
      const verified = status === 'VERIFIED';
      const partial = status === 'PARTIALLY_VERIFIED';

      Swal.fire({
        title: verified ? 'Verification Successful!' : partial ? 'Partial Verification' : 'Verification Failed',
        text: `Match score: ${scorePercentage}% (${verifiedCount} of ${totalProofs} fields matched).`,
        icon: verified ? 'success' : partial ? 'warning' : 'error',
        confirmButtonColor: '#800000',
      });

      onClose();
      setVerificationInputs({});

      await onVerified();
    } catch (error) {
      const message = isAxiosError(error) && error.response?.data?.message;
      setVerificationError(message || 'Verification failed. Please try again.');
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <Dialog
      titleId="verification-title"
      descriptionId="verification-help"
      initialFocusRef={firstProofInput}
      onClose={closeDialog}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative p-6"
      >
        <button
          onClick={closeDialog}
          aria-label={t('recovery.closeVerification')}
          className="ui-quiet absolute right-2 top-2"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center space-x-2.5 mb-4">
          <div className="bg-brand-700/10 p-2 rounded-xl">
            <ShieldCheck className="w-6 h-6 text-brand-700 dark:text-brand-300" />
          </div>
          <div>
            <h3 id="verification-title" className="pr-6 text-lg font-bold">
              {t('recovery.verifyOwnership')}
            </h3>
            <p id="verification-help" className="text-xs text-gray-500 dark:text-slate-400">
              {t('recovery.verifyHelp')}
            </p>
          </div>
        </div>

        <form onSubmit={handleVerifySubmit} aria-busy={isVerifying} className="space-y-4">
          {verificationError && (
            <p
              role="alert"
              className="rounded-xl bg-red-50 p-3 text-sm text-red-800 dark:bg-red-950 dark:text-red-200"
            >
              {verificationError}
            </p>
          )}
          <div className="max-h-[300px] overflow-y-auto pr-1 space-y-3.5">
            {proofs.map((proof, index) => {
              const label =
                proof.proofType === 'custom'
                  ? proof.customLabel || ''
                  : proof.proofType
                      .replace(/([A-Z])/g, ' $1')
                      .replace(/^./, (str: string) => str.toUpperCase());
              return (
                <div key={proof._id} className="space-y-1">
                  <label htmlFor={'proof-' + proof._id} className="ui-label">
                    {label}
                  </label>
                  <input
                    id={'proof-' + proof._id}
                    ref={index === 0 ? firstProofInput : undefined}
                    required
                    type="text"
                    placeholder={`Enter ${label.toLowerCase()}...`}
                    value={verificationInputs[proof._id] || ''}
                    onChange={(e) =>
                      setVerificationInputs((prev) => ({
                        ...prev,
                        [proof._id]: e.target.value,
                      }))
                    }
                    className="ui-field"
                  />
                </div>
              );
            })}
          </div>

          <div className="flex space-x-3 pt-2">
            <button
              type="button"
              onClick={closeDialog}
              className="flex-1 px-4 py-2.5 border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition text-sm font-semibold dark:border-slate-700 dark:text-slate-300"
            >
              {t('recovery.cancel')}
            </button>
            <button
              type="submit"
              disabled={isVerifying}
              className="flex-1 px-4 py-2.5 bg-brand-700 text-white rounded-xl hover:bg-brand-800 transition text-sm font-semibold disabled:opacity-75"
            >
              {t(isVerifying ? 'recovery.verifying' : 'recovery.submit')}
            </button>
          </div>
        </form>
      </motion.div>
    </Dialog>
  );
}
