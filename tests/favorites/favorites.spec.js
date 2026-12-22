import { randomUUID } from 'node:crypto';
import { test, expect } from '../../fixtures/advertisements.fixture.js';
import { FavoritesPage } from '../../pages/favoritesPage.js';
import { MainPage } from '../../pages/mainPage.js';

async function addFromCatalog(catalog, advertisement) {
  await catalog.search(advertisement.title);
  await expect(catalog.catalogTitles).toHaveText([advertisement.title]);
  const card = catalog.cardByTitle(advertisement.title);
  await expect(card.link).toHaveAttribute('href', `/advertisements/${advertisement.id}`);
  await expect(card.heart).toHaveAttribute('aria-pressed', 'false');
  await card.toggleFavorite();
  await expect(card.heart).toHaveAttribute('aria-pressed', 'true');
}

async function expectFavorite(favorites, { id, title }) {
  const card = favorites.cardById(id);
  await expect(card.title, `В избранном должно быть объявление ${id}`).toBeVisible();
  await expect(card.title).toHaveText(title);
  await expect(card.heart).toHaveAttribute('aria-pressed', 'true');
}

test('F1: при первом открытии избранное гостя пустое', async ({ page }) => {
  const favorites = new FavoritesPage(page);
  await favorites.open();

  await expect(favorites.heading).toBeVisible();
  await expect(favorites.heading).toHaveText('Избранное');
  await expect(favorites.emptyMessage).toBeVisible();
  await expect(favorites.cards).toHaveCount(0);
});

test('F2: гость добавляет объявление из каталога в избранное', async ({ page, createTestAdvertisement }) => {
  const advertisement = await createTestAdvertisement();
  const catalog = new MainPage(page);
  const favorites = new FavoritesPage(page);
  await catalog.open();

  await addFromCatalog(catalog, advertisement);
  await catalog.openGuestFavorites();

  await expectFavorite(favorites, advertisement);
});

test('F3: после обновления страницы объявление остаётся в избранном', async ({ page, createTestAdvertisement }) => {
  const advertisement = await createTestAdvertisement();
  const catalog = new MainPage(page);
  const favorites = new FavoritesPage(page);
  await catalog.open();
  await addFromCatalog(catalog, advertisement);
  await catalog.openGuestFavorites();
  await expectFavorite(favorites, advertisement);

  await favorites.reload();

  await expectFavorite(favorites, advertisement);
});

test('F4: удаление из избранного сбрасывает сердечко и в каталоге', async ({ page, createTestAdvertisement }) => {
  const advertisement = await createTestAdvertisement();
  const catalog = new MainPage(page);
  const favorites = new FavoritesPage(page);
  await catalog.open();
  await addFromCatalog(catalog, advertisement);
  await catalog.openGuestFavorites();

  const card = favorites.cardById(advertisement.id);
  await card.toggleFavorite();

  await expect(card.root).toHaveCount(0);
  await expect(favorites.emptyMessage).toBeVisible();
  await expect(favorites.cards).toHaveCount(0);

  await catalog.open();
  await catalog.search(advertisement.title);
  await expect(catalog.catalogTitles).toHaveText([advertisement.title]);
  const catalogCard = catalog.cardByTitle(advertisement.title);
  await expect(catalogCard.link).toHaveAttribute('href', `/advertisements/${advertisement.id}`);
  await expect(catalogCard.heart).toHaveAttribute('aria-pressed', 'false');
});

test('F5: поиск без совпадений скрывает карточки, а сброс возвращает обе', async ({
  page, createTestAdvertisement,
}) => {
  const first = await createTestAdvertisement();
  const second = await createTestAdvertisement();
  const catalog = new MainPage(page);
  const favorites = new FavoritesPage(page);
  await catalog.open();
  await addFromCatalog(catalog, first);
  await addFromCatalog(catalog, second);
  await catalog.openGuestFavorites();
  await expectFavorite(favorites, first);
  await expectFavorite(favorites, second);

  await favorites.search(`Безсовпадений${randomUUID()}`);
  await expect(favorites.cards).toHaveCount(0);
  await expect(favorites.emptyMessage).toBeVisible();

  await favorites.clearSearch();
  await expect(favorites.searchInput).toHaveValue('');
  await expectFavorite(favorites, first);
  await expectFavorite(favorites, second);
  await expect(favorites.cards).toHaveCount(2);
});
