import { test, expect } from '../../fixtures/advertisements.fixture.js';
import { advertisementData } from '../../helpers/advertisements.js';
import { AdvertisementPage } from '../../pages/advertisementPage.js';
import { CreateAdvertisementPage } from '../../pages/createAdvertisementPage.js';
import { LoginPage } from '../../pages/loginPage.js';
import { MainPage } from '../../pages/mainPage.js';
import { MyAdvertisementsPage } from '../../pages/myAdvertisementsPage.js';
import { ProfilePage } from '../../pages/profilePage.js';

test('C1: опубликованное объявление есть в профиле, каталоге и открывается с введёнными данными', async ({
  authedPage, publication,
}) => {
  const data = advertisementData();
  const form = new CreateAdvertisementPage(authedPage);
  const main = new MainPage(authedPage);
  const profile = new ProfilePage(authedPage);
  const myAdvertisements = new MyAdvertisementsPage(authedPage);
  const advertisement = new AdvertisementPage(authedPage);

  await test.step('Опубликовать объявление с фотографией', async () => {
    await form.open();
    await form.fill(data);
    await form.submit();
    await expect.poll(() => publication.responses, {
      message: 'Публикация должна вернуть статус 201 и ID объявления',
    }).toEqual([{ status: 201, id: expect.any(String) }]);
    await expect(form.form).toBeHidden();
  });

  await test.step('Найти точное название в «Моих объявлениях»', async () => {
    await main.openProfile();
    await expect(authedPage).toHaveURL(/\/my\/profile$/);
    await profile.openMyAdvertisements();
    await expect(authedPage).toHaveURL(/\/my\/advertisements$/);
    await expect(myAdvertisements.titleOf(data.title)).toBeVisible();
  });

  await test.step('Найти объявление по полному названию и открыть из выдачи', async () => {
    await main.open();
    await main.search(data.title);
    await expect(main.catalogTitles).toHaveText([data.title]);
    const card = main.cardByTitle(data.title);
    const path = `/advertisements/${publication.responses[0].id}`;
    await expect(card.title).toBeVisible();
    await expect(card.title).toHaveText(data.title);
    await expect(card.link).toHaveAttribute('href', path);
    await card.open();
    await expect(authedPage).toHaveURL(new URL(path, authedPage.url()).href);
  });

  await expect(advertisement.title).toHaveText(data.title);
  await expect(advertisement.description).toHaveText(data.description);
  await expect(advertisement.price).toHaveText(`${data.price.toLocaleString('ru-RU')} ₽`);
  await expect(advertisement.quantity).toHaveText(`В наличии ${data.quantity} шт.`);
  const photo = advertisement.photoOf(data.title);
  await expect(photo).toBeVisible();
  await expect.poll(() => photo.evaluate((image) => image.naturalWidth), {
    message: 'Фотография объявления должна загрузиться',
  }).toBeGreaterThan(0);
});

test('C2: пустая форма остаётся открытой и показывает три ошибки', async ({ authedPage, publication }) => {
  const form = new CreateAdvertisementPage(authedPage);
  await form.open();
  await form.submit();

  await expect(form.form).toBeVisible();
  await expect(authedPage).toHaveURL(/\/advertisements\/create$/);
  for (const [field, message] of [
    ['title', 'Введите название объявления'],
    ['description', 'Добавьте описание'],
    ['photo', 'Загрузите хотя бы одну фотографию'],
  ]) {
    await expect(form.error(field)).toBeVisible();
    await expect(form.error(field)).toHaveText(message);
  }
  expect(publication.requests, 'Пустая форма не должна отправлять запрос создания').toEqual([]);
});

test('C3: гостя со страницы создания переводит на страницу входа', async ({ page }) => {
  const form = new CreateAdvertisementPage(page);
  const login = new LoginPage(page);

  await form.open();

  await expect(page).toHaveURL(/\/auth\/login(?:\?.*)?$/);
  await expect(login.heading).toBeVisible();
});

for (const { name, values, field, message } of [
  {
    name: 'C4: цена 1 000 001 ₽ не проходит валидацию',
    values: { price: 1_000_001 },
    field: 'price',
    message: 'Цена не должна превышать 1 000 000 ₽',
  },
  {
    name: 'C5: количество 101 не проходит валидацию',
    values: { quantity: 101 },
    field: 'quantity',
    message: 'Количество не должно превышать 100',
  },
]) {
  test(name, async ({ authedPage, publication }) => {
    const form = new CreateAdvertisementPage(authedPage);
    const data = advertisementData(values);
    await form.open();
    await form.fill(data);
    await expect(form.photoPreview).toBeVisible();
    const photoSource = await form.photoPreview.getAttribute('src');
    await form.submit();

    await expect(form.error(field)).toBeVisible();
    await expect(form.error(field)).toHaveText(message);
    await expect(form.form).toBeVisible();
    await expect(authedPage).toHaveURL(/\/advertisements\/create$/);
    await expect(form.title).toHaveValue(data.title);
    await expect(form.description).toHaveValue(data.description);
    await expect(form.price).toHaveValue(String(data.price));
    await expect(form.quantity).toHaveValue(String(data.quantity));
    await expect(form.photoPreview).toBeVisible();
    await expect(form.photoPreview).toHaveAttribute('src', photoSource);
    expect(publication.requests, 'Невалидная форма не должна отправлять запрос создания').toEqual([]);
  });
}
