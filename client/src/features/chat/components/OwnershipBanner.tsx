import { useTranslation } from 'react-i18next';
import { ShieldQuestion } from 'lucide-react';
import { participantId, type ChatItem } from '../conversation';

interface Props {
  item: ChatItem;
  userId: string;
  onVerify: () => void;
}

export default function OwnershipBanner({ item, userId, onVerify }: Props) {
  const { t } = useTranslation();
  if (!item.ownershipProofs?.length) return null;
  const isClaimant = participantId(item.createdBy) !== userId;
  const history = item.verificationHistory;
  const last = history?.[history.length - 1];
  const verified = last?.overallStatus === 'VERIFIED';
  const partial = last?.overallStatus === 'PARTIALLY_VERIFIED';
  const isVerified = verified || partial;

  return (
    <div
      className={`border-b border-gray-100 p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-3 sm:space-y-0 ${isVerified ? 'bg-green-50 dark:bg-green-900/20' : 'bg-amber-50 dark:bg-amber-900/20'}`}
    >
      <div className="text-xs text-gray-700 dark:text-gray-300">
        <span
          className={`font-bold uppercase block mb-1 ${isVerified ? 'text-green-700 dark:text-green-400' : 'text-amber-700 dark:text-amber-400'}`}
        >
          <ShieldQuestion className="w-3 h-3 inline mr-1" />
          Ownership details {isVerified ? '(Verified)' : '(Not yet verified)'}
        </span>
        This item has {item.ownershipProofs.length} private ownership detail(s) registered.
        {last ? (
          <span className="ui-muted block mt-1">
            Last attempt:{' '}
            <strong
              className={
                isVerified
                  ? 'text-green-700 dark:text-green-300'
                  : 'text-red-600 dark:text-red-300'
              }
            >
              {verified ? 'Verified' : partial ? 'Partially verified' : 'Not verified'}{' '}
              ({last.scorePercentage}% Match)
            </strong>
          </span>
        ) : (
          <span className="ui-muted block mt-1">
            No verification attempts have been made yet.
          </span>
        )}
      </div>
      {isClaimant && !isVerified && (
        <button
          onClick={onVerify}
          className="ui-primary"
        >
          {t('recovery.verifyDetails')}
        </button>
      )}
    </div>
  );
}
