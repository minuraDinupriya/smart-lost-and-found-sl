import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Award, Box, Gift, User } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import PageNavigation from '../../../components/common/PageNavigation';
import ProfileHeader from '../components/ProfileHeader';
import ProfileHistory from '../components/ProfileHistory';
import { BankForm, PersonalForm } from '../components/ProfileForms';
import { useProfileEditor } from '../hooks/useProfileEditor';
import { useProfileHistory, type ProfileTab } from '../hooks/useProfileHistory';

const tabs = [
  { id: 'profile', label: 'profile.personalInfo', icon: User },
  { id: 'claimed', label: 'profile.claimedItemHistory', icon: Box },
  { id: 'returned', label: 'profile.foundReturnedHistory', icon: Gift },
  { id: 'bank', label: 'profile.bankDetails', icon: Award },
] as const;

export default function ProfilePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<ProfileTab>('profile');
  const { user, avatar, personal, bank } = useProfileEditor();
  const history = useProfileHistory(activeTab);

  useEffect(() => {
    if (!user) navigate('/login');
  }, [user, navigate]);

  if (!user) return null;
  const visibleTabs = user.role === 'police' ? tabs.slice(0, 1) : tabs;

  return (
    <div className="max-w-4xl mx-auto my-8">
      <PageNavigation />
      <ProfileHeader user={user} {...avatar} />
      <div className="flex overflow-x-auto space-x-2 mb-6 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
        {visibleTabs.map(({ id, label, icon: Icon }) => (
          <button key={id}
            onClick={() => setActiveTab(id)}
            className={`flex items-center space-x-2 px-6 py-3.5 rounded-2xl font-bold transition-all whitespace-nowrap ${
              activeTab === id ? 'bg-brand-700 text-white shadow-lg' : 'bg-white dark:bg-slate-800 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-700'
            }`}
          >
            <Icon className="w-5 h-5" />
            <span>{t(label)}</span>
          </button>
        ))}
      </div>
      <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-xl border border-gray-100 dark:border-slate-700 p-8">
        {activeTab === 'profile' && <PersonalForm {...personal} />}
        {activeTab === 'bank' && <BankForm {...bank} />}
        {(activeTab === 'claimed' || activeTab === 'returned') && (
          <ProfileHistory tab={activeTab} {...history} openBank={() => setActiveTab('bank')} />
        )}
      </div>
    </div>
  );
}
