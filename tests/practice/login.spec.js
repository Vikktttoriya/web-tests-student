import { test, expect } from '../../fixtures/auth.fixture.js';
import { MainPage } from '../../pages/mainPage.js';
import { LoginPopupPage } from '../../pages/loginPopupPage.js';
import { ProfilePage } from '../../pages/profilePage.js';
import { loadCredentials } from '../../configs/environment.js';

test.describe('Авторизация', () => {
  test('пустая форма показывает ошибки email и пароля', async ({ page }) => {
    // Arrange
    const main = new MainPage(page);
    const popup = new LoginPopupPage(page);
    await main.open();
    await main.openLogin();

    // Act
    await popup.submit();

    // Assert
    await expect(popup.emailError).toHaveText('Email обязателен');
    await expect(popup.passwordError).toHaveText('Пароль обязателен');
  });

  test('вход через API: профиль показывает email учебного аккаунта', async ({ authedPage }) => {
    // Arrange: фикстура подготовила авторизованную страницу
    const main = new MainPage(authedPage);
    const profile = new ProfilePage(authedPage);
    const { email } = loadCredentials();

    // Act
    await main.openProfile();

    // Assert
    await expect(authedPage).toHaveURL(/\/my\/profile$/);
    await expect(profile.email).toBeVisible();
    await expect(profile.email).toHaveText(email);
  });
});
