import { useCallback, useState } from 'react';
import Swal from 'sweetalert2';
import { toast } from 'react-hot-toast';
import { getAdminUsers, updateAdminUserRole, deleteAdminUser, AdminUser } from '../../../services/adminService';

export function useAdminUsers(fetchStats: () => Promise<void>, currentUserId?: string) {
  // User Management State
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [usersLoading, setUsersLoading] = useState<boolean>(false);
  const [userSearch, setUserSearch] = useState<string>('');
  const [appliedUserSearch, setAppliedUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState<string>('ALL');
  const [userPage, setUserPage] = useState<number>(1);
  const [userTotalPages, setUserTotalPages] = useState<number>(1);
  const [userTotalCount, setUserTotalCount] = useState<number>(0);

  // Fetch Users
  const fetchUsers = useCallback(async () => {
    setUsersLoading(true);
    try {
      const data = await getAdminUsers(userPage, 15, appliedUserSearch, userRoleFilter);
      setUsers(data.users);
      setUserTotalPages(data.totalPages);
      setUserTotalCount(data.totalUsers);
    } catch (error) {
      console.error('Failed to fetch admin users:', error);
      toast.error('Failed to load users.');
    } finally {
      setUsersLoading(false);
    }
  }, [userPage, appliedUserSearch, userRoleFilter]);

  const searchUsers = () => {
    if (userPage === 1 && appliedUserSearch === userSearch) return fetchUsers();
    setUserPage(1);
    setAppliedUserSearch(userSearch);
  };

  // Handle User Role Change
  const handleChangeRole = (u: AdminUser) => {
    Swal.fire({
      title: `Update Role for ${u.username}`,
      input: 'select',
      inputOptions: {
        user: 'Regular User',
        police: 'Police Station Officer',
        admin: 'System Administrator',
      },
      inputValue: u.role,
      showCancelButton: true,
      confirmButtonColor: '#800000',
      confirmButtonText: 'Save Role',
    }).then(async (result) => {
      if (result.isConfirmed && result.value) {
        const newRole = result.value as 'user' | 'police' | 'admin';
        let policeStationName = u.policeStationName || '';

        if (newRole === 'police') {
          const stationPrompt = await Swal.fire({
            title: 'Police Station Name',
            input: 'text',
            inputLabel: 'Enter Police Station Name (e.g. Maharagama Police)',
            inputValue: policeStationName,
            showCancelButton: true,
            inputValidator: (value) => {
              if (!value) return 'Police station name is required for Police role!';
            },
          });
          if (!stationPrompt.isConfirmed) return;
          policeStationName = stationPrompt.value;
        }

        try {
          await updateAdminUserRole(u._id, newRole, policeStationName);
          toast.success(`Updated ${u.username}'s role to ${newRole}`);
          fetchUsers();
          fetchStats();
        } catch (error) {
          toast.error('Failed to update user role.');
        }
      }
    });
  };

  // Handle User Deletion
  const handleDeleteUser = (u: AdminUser) => {
    if (u._id === currentUserId) {
      toast.error('You cannot delete your own admin account from here.');
      return;
    }

    Swal.fire({
      title: `Delete User ${u.username}?`,
      text: 'This will permanently remove the user account from the system.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      confirmButtonText: 'Yes, Delete User',
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await deleteAdminUser(u._id);
          toast.success(`User ${u.username} deleted.`);
          fetchUsers();
          fetchStats();
        } catch (error: any) {
          toast.error(error.response?.data?.message || 'Failed to delete user.');
        }
      }
    });
  };

  return {
    fetchUsers,
    users, usersLoading, userSearch, setUserSearch,
    userRoleFilter, setUserRoleFilter, userPage, setUserPage,
    userTotalPages, userTotalCount, searchUsers, handleChangeRole,
    handleDeleteUser,
  };
}
