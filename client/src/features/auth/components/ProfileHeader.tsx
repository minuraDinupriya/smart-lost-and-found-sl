import { useRef } from 'react';
import { Camera, Shield, Award } from 'lucide-react';
import type { ProfileEditor } from '../hooks/useProfileEditor';

type Props = ProfileEditor['avatar'] & { user: NonNullable<ProfileEditor['user']> };

export default function ProfileHeader({ user, previewUrl, handleFileChange }: Props) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };
  return (
    <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-xl border border-gray-100 dark:border-slate-700 overflow-hidden mb-6">
      <div className="h-32 bg-gradient-to-r from-brand-700 to-[#500000] relative">
        <div className="absolute right-6 top-6 bg-white/10 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/10 flex items-center text-white space-x-1.5 shadow-sm dark:bg-slate-800/10">
          <Shield className="w-4 h-4 text-amber-400 dark:text-amber-300" />
          <span className="text-xs font-extrabold tracking-wider uppercase">{user.role}</span>
        </div>
      </div>

      <div className="px-6 pb-6 relative flex flex-col md:flex-row md:items-end justify-between">
        <div className="flex items-end -mt-16 mb-4 md:mb-0">
          <div className="relative group cursor-pointer" onClick={handleAvatarClick}>
            <div className="w-32 h-32 rounded-3xl overflow-hidden border-4 border-white dark:border-slate-800 bg-slate-100 dark:bg-slate-700 shadow-lg relative flex items-center justify-center">
              {previewUrl ? (
                <img src={previewUrl} alt="Preview" className="w-full h-full object-cover transition duration-300 group-hover:scale-105" />
              ) : (
                <div className="w-full h-full bg-brand-700 text-white flex items-center justify-center font-bold text-4xl">
                  {user.username.charAt(0).toUpperCase()}
                </div>
              )}
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                <Camera className="w-8 h-8 text-white animate-pulse" />
              </div>
            </div>
            <div className="absolute -bottom-2 -right-2 bg-brand-700 text-white p-2 rounded-2xl border-4 border-white dark:border-slate-800 shadow-md group-hover:bg-brand-800 transition-colors">
              <Camera className="w-4 h-4" />
            </div>
          </div>
          <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
        </div>

        {user.role !== 'police' && (
          <div className="bg-yellow-50/60 dark:bg-yellow-900/20 border border-yellow-200/80 dark:border-yellow-900/50 rounded-2xl p-4 flex items-center space-x-3.5 shadow-sm max-w-[200px]">
            <div className="p-2.5 bg-yellow-100/80 dark:bg-yellow-900/40 rounded-xl text-yellow-700 dark:text-yellow-500">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-yellow-600 dark:text-yellow-500 font-bold uppercase tracking-wider">Karma points</p>
              <p className="text-xl font-black text-yellow-700 dark:text-yellow-400">{user.karmaPoints || 0} pts</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
