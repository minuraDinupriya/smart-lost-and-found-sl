import { useCallback, useState } from 'react';
import Swal from 'sweetalert2';
import { toast } from 'react-hot-toast';
import { getAdminItems, updateAdminItemStatus, deleteAdminItem, AdminItem } from '../../../services/adminService';

export function useAdminPosts(fetchStats: () => Promise<void>) {
  // Posts Control State
  const [items, setItems] = useState<AdminItem[]>([]);
  const [itemsLoading, setItemsLoading] = useState<boolean>(false);
  const [itemSearch, setItemSearch] = useState<string>('');
  const [appliedItemSearch, setAppliedItemSearch] = useState('');
  const [itemTypeFilter, setItemTypeFilter] = useState<string>('ALL');
  const [itemStatusFilter, setItemStatusFilter] = useState<string>('ALL');
  const [itemArchiveFilter, setItemArchiveFilter] = useState<string>('ALL');
  const [itemPage, setItemPage] = useState<number>(1);
  const [itemTotalPages, setItemTotalPages] = useState<number>(1);
  const [itemTotalCount, setItemTotalCount] = useState<number>(0);

  // Fetch Items
  const fetchItems = useCallback(async () => {
    setItemsLoading(true);
    try {
      const data = await getAdminItems(
        itemPage,
        15,
        appliedItemSearch,
        itemTypeFilter,
        itemStatusFilter,
        itemArchiveFilter
      );
      setItems(data.items);
      setItemTotalPages(data.totalPages);
      setItemTotalCount(data.totalItems);
    } catch (error) {
      console.error('Failed to fetch admin items:', error);
      toast.error('Failed to load posts.');
    } finally {
      setItemsLoading(false);
    }
  }, [itemPage, appliedItemSearch, itemTypeFilter, itemStatusFilter, itemArchiveFilter]);

  const searchItems = () => {
    if (itemPage === 1 && appliedItemSearch === itemSearch) return fetchItems();
    setItemPage(1);
    setAppliedItemSearch(itemSearch);
  };

  // Handle Post Deletion
  const handleDeletePost = (id: string, title: string) => {
    Swal.fire({
      title: 'Remove Post?',
      html: `Are you sure you want to permanently delete post <strong>"${title}"</strong>?<br/><span class="text-red-500 text-sm">This action cannot be undone!</span>`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, Delete Post!',
      cancelButtonText: 'Cancel',
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await deleteAdminItem(id);
          toast.success('Post removed successfully.');
          fetchItems();
          fetchStats();
        } catch (error) {
          toast.error('Failed to delete post.');
        }
      }
    });
  };

  // Handle Post Status Update
  const handleUpdateStatus = async (id: string, newStatus: string) => {
    try {
      await updateAdminItemStatus(id, { status: newStatus });
      toast.success(`Post status updated to "${newStatus}"`);
      fetchItems();
      fetchStats();
    } catch (error) {
      toast.error('Failed to update status.');
    }
  };

  // Handle Post Archive Toggle
  const handleToggleArchive = async (id: string, currentArchiveStatus: string) => {
    const newStatus = currentArchiveStatus === 'active' ? 'archived' : 'active';
    try {
      await updateAdminItemStatus(id, { archiveStatus: newStatus });
      toast.success(`Post is now ${newStatus}`);
      fetchItems();
      fetchStats();
    } catch (error) {
      toast.error('Failed to toggle archive status.');
    }
  };

  return {
    fetchItems,
    items, itemsLoading, itemSearch, setItemSearch,
    itemTypeFilter, setItemTypeFilter, itemStatusFilter, setItemStatusFilter,
    itemArchiveFilter, setItemArchiveFilter, itemPage, setItemPage,
    itemTotalPages, itemTotalCount, searchItems, handleDeletePost,
    handleUpdateStatus, handleToggleArchive,
  };
}
