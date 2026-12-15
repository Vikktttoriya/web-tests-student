import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

export const advertisementEndpoint = '/api/v1/advertisement';
const photoPath = fileURLToPath(new URL('../assets/test-photo.png', import.meta.url));

export function advertisementData(overrides = {}) {
  return {
    title: `E2E ${randomUUID()}`,
    description: 'Описание товара для UI-теста Testboard.',
    price: 1234,
    quantity: 2,
    photoPath,
    ...overrides,
  };
}

export async function parseCreatedAdvertisement(response) {
  if (response?.status() !== 201) {
    throw new Error(`Ожидался статус создания 201, получен: ${response?.status() ?? 'нет ответа'}`);
  }

  const advertisement = await response.json();
  if (typeof advertisement.id !== 'string' || !advertisement.id) {
    throw new Error('Ответ о создании объявления не содержит ID');
  }
  return advertisement;
}

export async function createAdvertisement(request, token, data) {
  const response = await request.post(advertisementEndpoint, {
    headers: { Authorization: `Bearer ${token}` },
    multipart: {
      title: data.title,
      description: data.description,
      price: data.price,
      quantity: data.quantity,
      photos: {
        name: 'test-photo.png',
        mimeType: 'image/png',
        buffer: await readFile(data.photoPath),
      },
    },
  });
  return parseCreatedAdvertisement(response);
}

export async function deleteOwnedAdvertisement(request, { user, token }, id) {
  const params = { id };
  const current = await request.get(advertisementEndpoint, { params, maxRetries: 2 });
  if (current.status() === 404) return;
  if (!current.ok()) {
    throw new Error(`Не удалось проверить владельца объявления ${id}: HTTP ${current.status()}`);
  }

  const { user_id: ownerId } = await current.json();
  if (!user.id || ownerId !== user.id) {
    throw new Error(`Объявление ${id} не удалено: ожидался владелец ${user.id}, получен ${ownerId}`);
  }

  const deleted = await request.delete(advertisementEndpoint, {
    params,
    headers: { Authorization: `Bearer ${token}` },
    maxRetries: 2,
  });
  if (deleted.status() !== 204 && deleted.status() !== 404) {
    throw new Error(`Не удалось удалить объявление ${id}: HTTP ${deleted.status()}`);
  }
}
