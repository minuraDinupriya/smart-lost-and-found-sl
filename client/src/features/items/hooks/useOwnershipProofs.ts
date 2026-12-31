import { useState } from 'react';
import Swal from 'sweetalert2';
import type { OwnershipProof } from '../utils/itemFormData';

export function useOwnershipProofs() {
  const [ownershipProofs, setOwnershipProofs] = useState<OwnershipProof[]>([]);
  const [newProofType, setNewProofType] = useState('serialNumber');
  const [newCustomLabel, setNewCustomLabel] = useState('');
  const [newProofValue, setNewProofValue] = useState('');

  const handleAddProof = () => {
    if (!newProofValue.trim()) {
      Swal.fire({
        icon: 'warning',
        title: 'Value required',
        text: 'Please enter a value or description for this proof.',
        confirmButtonColor: '#800000',
      });
      return;
    }
    if (newProofType === 'custom' && !newCustomLabel.trim()) {
      Swal.fire({
        icon: 'warning',
        title: 'Label required',
        text: 'Please enter a custom label name.',
        confirmButtonColor: '#800000',
      });
      return;
    }

    setOwnershipProofs((prev) => [
      ...prev,
      {
        proofType: newProofType,
        customLabel: newProofType === 'custom' ? newCustomLabel.trim() : '',
        proofValue: newProofValue.trim(),
      },
    ]);

    // reset composition states
    setNewProofValue('');
    setNewCustomLabel('');
  };

  return {
    ownershipProofs, setOwnershipProofs, newProofType, setNewProofType,
    newCustomLabel, setNewCustomLabel, newProofValue, setNewProofValue, handleAddProof,
  };
}
