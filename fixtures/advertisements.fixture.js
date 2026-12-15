import { baseURL } from '../configs/environment.js';
import { test as base, expect } from './auth.fixture.js';
import {
  advertisementData,
  advertisementEndpoint,
  createAdvertisement,
  deleteOwnedAdvertisement,
  parseCreatedAdvertisement,
} from '../helpers/advertisements.js';

const testboardOrigin = new URL(baseURL).origin;

export const test = base.extend({
  advertisementRegistry: async ({ request, sellerAuth }, use) => {
    const ids = new Set();
    try {
      await use({
        remember: (id) => ids.add(id),
        async create() {
          const advertisement = await createAdvertisement(request, sellerAuth.token, advertisementData());
          ids.add(advertisement.id);
          return advertisement;
        },
      });
    } finally {
      const results = await Promise.allSettled(
        [...ids].map((id) => deleteOwnedAdvertisement(request, sellerAuth, id)),
      );
      const failures = results.filter((result) => result.status === 'rejected');
      if (failures.length) {
        throw new AggregateError(failures.map((result) => result.reason), 'Ошибки очистки объявлений');
      }
    }
  },

  createTestAdvertisement: async ({ advertisementRegistry }, use) => {
    await use(advertisementRegistry.create);
  },

  publication: async ({ page, advertisementRegistry }, use) => {
    const requests = [];
    const responses = [];
    const pending = [];
    const capture = (request) => {
      if (request.method() !== 'POST') return;
      const { origin, pathname } = new URL(request.url());
      if (origin !== testboardOrigin || pathname !== advertisementEndpoint) return;

      requests.push(`${request.method()} ${request.url()}`);
      pending.push(request.response().then(async (response) => {
        const result = { status: response?.status() };
        if (result.status === 201) {
          const advertisement = await parseCreatedAdvertisement(response);
          advertisementRegistry.remember(advertisement.id);
          result.id = advertisement.id;
        }
        responses.push(result);
      }).catch((error) => {
        responses.push({ error: error.message });
      }));
    };

    page.on('request', capture);
    try {
      await use({ requests, responses });
    } finally {
      page.off('request', capture);
      await Promise.all(pending);
      for (const response of responses) {
        if (response.error) throw new Error(`Не удалось обработать ответ создания: ${response.error}`);
      }
    }
  },
});

export { expect };
