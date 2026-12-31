import { expect, test } from '@playwright/test';

const user = { _id: '000000000000000000000001', username: 'Finder', role: 'user', karmaPoints: 50 };
const owner = { _id: '000000000000000000000002', username: 'Owner' };
const itemId = '000000000000000000000101';
const bankDetails = { bankName: 'Test Bank', branchName: 'Demo', accountName: 'Finder', accountNumber: '0001' };

test.beforeEach(async ({ page, baseURL }) => {
  await page.addInitScript(account => {
    localStorage.setItem('token', 'synthetic-session');
    localStorage.setItem('username', account.username);
    localStorage.setItem('userId', account._id);
    localStorage.setItem('app_language', 'en');
  }, user);
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    return url.origin === baseURL && !url.pathname.startsWith('/socket.io/')
      ? route.continue() : route.abort();
  });
  await page.route('**/api/**', route => route.abort());
  await page.route('**/api/auth/me', route => route.fulfill({ json: { user: { ...user, bankDetails } } }));
  await page.route('**/api/messages/unread-count', route => route.fulfill({ json: { count: 0 } }));
});

async function openProfile(page) {
  await page.goto('/post?type=LOST');
  await page.getByRole('button', { name: 'Account and tools' }).click();
  await page.getByRole('link', { name: 'Profile', exact: true }).click();
  await expect(page.getByPlaceholder('Enter your username')).toHaveValue(user.username);
}

test('profile and bank drafts survive switching tabs and use separate save formats', async ({ page }) => {
  await openProfile(page);
  const username = page.getByPlaceholder('Enter your username');
  await username.fill('  New name  ');
  const bank = page.getByRole('button', { name: 'Bank Details (Payouts)' });
  await bank.click();
  await expect(page.getByLabel('Account Number')).toHaveValue('0001');
  await page.getByLabel('Branch').fill('Test Branch');
  await page.getByRole('button', { name: 'Personal Info' }).click();
  await expect(username).toHaveValue('  New name  ');
  await bank.click();
  await expect(page.getByLabel('Branch')).toHaveValue('Test Branch');

  await page.route('**/api/auth/profile/bank', route => route.fulfill({ json: { message: 'Bank saved' } }));
  const bankRequest = page.waitForRequest('**/api/auth/profile/bank');
  await page.getByRole('button', { name: 'Save Bank Details' }).click();
  const request = await bankRequest;
  expect(request.method()).toBe('PUT');
  expect(request.postDataJSON()).toEqual({ ...bankDetails, branchName: 'Test Branch' });
  await expect(page.getByText('Bank saved')).toBeVisible();
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Personal Info' }).click();
  await username.fill('  New name  ');
  await page.locator('main input[type=file]').setInputFiles({
    name: 'avatar.svg', mimeType: 'image/svg+xml',
    buffer: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="2" height="2"/>'),
  });
  await expect(page.getByAltText('Preview')).toHaveAttribute('src', /^blob:/);
  await page.route('**/api/auth/profile', route => route.fulfill({ json: { message: 'Profile saved' } }));
  const profileRequest = page.waitForRequest('**/api/auth/profile');
  await page.getByRole('button', { name: 'Save Changes' }).click();
  const upload = await profileRequest;
  expect(upload.method()).toBe('PUT');
  expect(upload.headers()['content-type']).toContain('multipart/form-data');
  expect(upload.postDataBuffer().toString()).toContain('name="username"\r\n\r\nNew name\r\n');
  expect(upload.postDataBuffer().toString()).toContain('name="profilePicture"; filename="avatar.svg"');
  await expect(page.getByText('Profile saved')).toBeVisible();
});

test('claimed and returned history use different people, rewards and cached results', async ({ page }) => {
  const record = { _id: 'one', itemId: { title: 'Watch' }, createdAt: '2026-01-01', status: 'RETURN_COMPLETED' };
  let ownerRequests = 0;
  await page.route('**/api/history/owner', route => {
    ownerRequests++;
    return route.fulfill({ json: [{ ...record, finderId: user, tip: { paymentStatus: 'paid', amount: 100 } }] });
  });
  await page.route('**/api/history/finder', route => route.fulfill({
    json: [{ ...record, ownerId: owner, tip: { paymentStatus: 'completed', payoutStatus: 'pending' } }],
  }));
  await openProfile(page);
  expect(ownerRequests).toBe(0);
  const claimed = page.getByRole('button', { name: 'Claimed Item History' });
  await claimed.click();
  await expect(page.getByRole('cell', { name: user.username, exact: true })).toBeVisible();
  await expect(page.getByText('Tip Sent ✓ (Rs. 100)')).toBeVisible();
  await page.getByRole('button', { name: 'Found & Returned History' }).click();
  await expect(page.getByRole('cell', { name: owner.username, exact: true })).toBeVisible();
  await page.getByText('Payout Pending (Add Bank)').click();
  await expect(page.getByLabel('Bank Name')).toHaveValue(bankDetails.bankName);
  await claimed.click();
  await expect(page.getByText('Tip Sent ✓ (Rs. 100)')).toBeVisible();
  expect(ownerRequests).toBe(1);
});

test('police profiles show personal info without rewards or history tabs', async ({ page }) => {
  await page.route('**/api/auth/me', route => route.fulfill({ json: { user: { ...user, role: 'police' } } }));
  await openProfile(page);
  const main = page.getByRole('main');
  await expect(main.getByText('police', { exact: true })).toBeVisible();
  await expect(main.getByText('Karma points')).toHaveCount(0);
  await expect(main.getByRole('button', { name: /History|Bank Details/ })).toHaveCount(0);
});

test('chat retries history, groups messages and preserves proof drafts after an error', async ({ page }) => {
  const item = {
    createdBy: owner, title: 'Watch', category: 'Electronics', type: 'LOST',
    ownershipProofs: [{ _id: 'mark', proofType: 'custom', customLabel: 'Mark' }],
  };
  await page.route(`**/api/items/${itemId}`, route => route.fulfill({ json: item }));
  const history = `**/api/messages/${itemId}/${owner._id}`;
  const createdAt = new Date().toISOString();
  await page.route(history, route => route.fulfill({ json: [
    { _id: 'a', senderId: user, receiverId: owner, text: 'Found it', createdAt },
    { _id: 'b', senderId: owner._id, receiverId: user._id, text: `See /items/${itemId}`, createdAt },
  ] }));
  await page.route(history, route => route.fulfill({ status: 503 }), { times: 1 });
  await page.route('**/api/handovers/**', route => route.fulfill({ json: { isFinder: true, record: null } }));
  await page.goto(`/chat/${itemId}/${owner._id}`);
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByRole('heading', { name: owner.username, exact: true })).toBeVisible();
  await expect(page.getByText('Today', { exact: true })).toHaveCount(1);
  await expect(page.getByRole('heading', { name: 'Watch' })).toBeVisible();
  await page.route(`**/api/items/${itemId}/download-pdf`, route => route.fulfill({
    body: '%PDF-1.4', contentType: 'application/pdf',
  }));
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download handover PDF' }).click();
  const pdf = await download;
  expect(pdf.suggestedFilename()).toBe(`Handover_Declaration_${itemId}.pdf`);
  expect(await pdf.failure()).toBeNull();
  const verify = page.getByRole('button', { name: 'Verify item details' });
  await verify.click();
  const mark = page.getByLabel('Mark', { exact: true });
  await mark.fill('Blue');
  await page.route('**/api/items/*/verify-ownership', route => route.fulfill({
    status: 400, json: { message: 'Invalid detail' },
  }));
  const submission = page.waitForRequest('**/api/items/*/verify-ownership');
  await page.getByRole('button', { name: 'Submit Proof' }).click();
  expect((await submission).postDataJSON()).toEqual({
    submittedProofs: [{ proofType: 'custom', customLabel: 'Mark', proofValue: 'Blue' }],
  });
  await expect(page.getByRole('alert')).toHaveText('Invalid detail');
  await page.keyboard.press('Escape');
  await verify.click();
  await expect(mark).toHaveValue('Blue');
  await expect(page.getByRole('alert')).toHaveCount(0);
});
