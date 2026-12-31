import { useState, useEffect } from 'react';
import { isAxiosError } from 'axios';
import { useAuth } from '../../../context/AuthContext';
import api from '../../../services/api';
import Swal from 'sweetalert2';

export function useProfileEditor() {
  const { user, fetchMe } = useAuth();
  const [username, setUsername] = useState('');
  const [profilePic, setProfilePic] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bankName, setBankName] = useState('');
  const [branchName, setBranchName] = useState('');
  const [accountName, setAccountName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');

  useEffect(() => {
    if (user) {
      setUsername(user.username);
      if (user.profilePicture) {
        const fullUrl = user.profilePicture.startsWith('http')
          ? user.profilePicture
          : `${api.defaults.baseURL?.replace('/api', '') || 'http://localhost:5000'}${user.profilePicture}`;
        setPreviewUrl(fullUrl);
      }
      if (user.bankDetails) {
        setBankName(user.bankDetails.bankName || '');
        setBranchName(user.bankDetails.branchName || '');
        setAccountName(user.bankDetails.accountName || '');
        setAccountNumber(user.bankDetails.accountNumber || '');
      }
    }
  }, [user]);

  useEffect(() => {
    if (previewUrl?.startsWith('blob:')) return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        Swal.fire({
          title: 'Invalid File Type',
          text: 'Please select an image file (PNG, JPG, JPEG).',
          icon: 'error',
          confirmButtonColor: '#800000',
        });
        return;
      }
      setProfilePic(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  async function save(request: () => Promise<{ data: { message: string } }>, fallback: string, timer: number) {
    setIsSubmitting(true);
    try {
      const { data } = await request();
      await fetchMe();
      Swal.fire({
        title: 'Success!', text: data.message, icon: 'success', confirmButtonColor: '#800000',
        timer, showConfirmButton: false,
      });
    } catch (error) {
      const message = isAxiosError(error) && error.response?.data?.message;
      Swal.fire({ title: 'Update Failed', text: message || fallback, icon: 'error', confirmButtonColor: '#800000' });
    } finally {
      setIsSubmitting(false);
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) {
      Swal.fire({ title: 'Error', text: 'Username cannot be empty.', icon: 'error', confirmButtonColor: '#800000' });
      return;
    }

    const formData = new FormData();
    formData.append('username', username.trim());
    if (profilePic) {
      formData.append('profilePicture', profilePic);
    }

    await save(() => api.put('/auth/profile', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }), 'Failed to update profile.', 2000);
  };

  const handleBankSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await save(() => api.put('/auth/profile/bank', {
      bankName, branchName, accountName, accountNumber,
    }), 'Failed to update bank details.', 3000);
  };

  return {
    user,
    avatar: { previewUrl, handleFileChange },
    personal: { username, setUsername, handleSubmit, isSubmitting },
    bank: {
      bankName, setBankName, branchName, setBranchName, accountName, setAccountName,
      accountNumber, setAccountNumber, handleBankSubmit, isSubmitting,
    },
  };
}

export type ProfileEditor = ReturnType<typeof useProfileEditor>;
