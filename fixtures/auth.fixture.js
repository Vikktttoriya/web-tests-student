import { test as base, expect } from '@playwright/test';
import { loadCredentials } from '../configs/environment.js';
import { login, applyAuthToLocalStorage } from '../helpers/auth.js';

export const test = base.extend({
  sellerAuth: async ({ request }, use) => {
    await use(await login(request, loadCredentials()));
  },
  authedPage: async ({ page, sellerAuth }, use) => {
    await applyAuthToLocalStorage(page, sellerAuth);
    await use(page);
  },
});

export { expect };
