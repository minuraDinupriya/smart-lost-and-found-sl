import type { LocationState } from '../components/LocationSelector';

export interface OwnershipProof {
  proofType: string;
  customLabel: string;
  proofValue: string;
}

interface ItemSubmission {
  fields: Record<string, string | boolean>;
  location: LocationState;
  mapPosition: [number, number] | null;
  imageFile: File | null;
  proofs: OwnershipProof[];
  mode: 'create' | 'edit';
}

export function buildItemFormData({
  fields, location, mapPosition, imageFile, proofs, mode,
}: ItemSubmission) {
  const data = new FormData();
  Object.entries(fields).forEach(([key, value]) => {
    data.append(key, typeof value === 'boolean' ? value.toString() : value);
  });
  data.append('province', location.province);
  data.append('district', location.district);
  data.append('city', location.city);
  // An empty list explicitly clears stored proofs on edit.
  if (mode === 'edit') data.append('ownershipProofs', JSON.stringify(proofs));

  if (mapPosition) {
    data.append('latitude', mapPosition[0].toString());
    data.append('longitude', mapPosition[1].toString());
  }

  if (imageFile) data.append('image', imageFile);

  if (mode === 'create' && proofs.length) data.append('ownershipProofs', JSON.stringify(proofs));
  return data;
}
