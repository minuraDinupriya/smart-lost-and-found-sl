import { expect, test } from '@playwright/test';
import { buildItemFormData } from '../src/features/items/utils/itemFormData';

const report = {
  fields: { title: 'Wallet', handedToPolice: false },
  location: { province: 'Western', district: 'Colombo', city: 'Colombo 1' },
  mapPosition: null,
  imageFile: null,
  proofs: [],
};

test('creation omits empty proofs while editing can clear existing proofs', () => {
  const create = buildItemFormData({ ...report, mode: 'create' });
  expect(Object.fromEntries(create)).toEqual({
    title: 'Wallet', handedToPolice: 'false', ...report.location,
  });
  const edit = buildItemFormData({ ...report, mode: 'edit' });
  expect(edit.get('ownershipProofs')).toBe('[]');
});

test('both forms preserve proof labels, coordinates and uploaded files', () => {
  const proofs = [{ proofType: 'custom', customLabel: 'Mark', proofValue: 'Initials' }];
  const imageFile = new File(['test'], 'wallet.jpg', { type: 'image/jpeg' });
  for (const mode of ['create', 'edit']) {
    const data = buildItemFormData({ ...report, mode, proofs, imageFile, mapPosition: [6.93, 79.85] });
    expect(data.getAll('ownershipProofs')).toEqual([JSON.stringify(proofs)]);
    expect(data.get('latitude')).toBe('6.93');
    expect(data.get('longitude')).toBe('79.85');
    expect(data.get('image')).toBe(imageFile);
  }
});
