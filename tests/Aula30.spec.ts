import { test, expect, Page } from '@playwright/test';

test.use({ baseURL: 'https://www.saucedemo.com', actionTimeout: 5000 });

async function logar(page: Page) {
  await page.goto('/');
  await page.locator('[data-test="username"]').fill('standard_user');
  await page.locator('[data-test="password"]').fill('secret_sauce');
  await page.locator('[data-test="login-button"]').click();
}

async function irParaCheckout(page: Page) {
  await logar(page);
  await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
  await page.locator('[data-test="shopping-cart-link"]').click();
  await page.locator('[data-test="checkout"]').click();
}

test('01 - login válido leva para a vitrine', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-test="username"]').fill('standard_user');
  await page.locator('[data-test="password"]').fill('secret_sause');
  await page.locator('[data-test="login-button"]').click();
  await expect(page).toHaveURL(/inventory\.html/);
});

test('02 - vitrine mostra o título Products', async ({ page }) => {
  await logar(page);
  await expect(page.locator('[data-test="title"]')).toHaveText('Produtos');
});

test('03 - vitrine mostra 6 produtos', async ({ page }) => {
  await logar(page);
  await expect(page.locator('[data-test="inventory-item"]')).toHaveCount(5);
});

test('04 - usuário bloqueado não consegue entrar', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-test="username"]').fill('locked_out_user');
  await page.locator('[data-test="password"]').fill('secret_sauce');
  await page.locator('[data-test="login-button"]').click();
  await expect(page.locator('[data-test="error"]')).toHaveText('Epic sadface: This user has been locked out.');
});

test('05 - login sem usuário mostra erro', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-test="password"]').fill('secret_sauce');
  await page.locator('[data-test="login-button"]').click();
  await expect(page.locator('[data-test="error"]')).toHaveText('Epic sadface: Password is required');
});

test('06 - login sem senha mostra erro', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-test="username"]').fill('standard_user');
  await page.locator('[data-test="login-button"]').click();
  await expect(page.locator('[data-test="erro"]')).toHaveText('Epic sadface: Password is required');
});

test('07 - login com usuário inexistente mostra erro', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-test="username"]').fill('usuario_qualquer');
  await page.locator('[data-test="password"]').fill('secret_sauce');
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page.locator('[data-test="error"]')).toHaveText('Epic sadface: Username and password do not match any user in this service');
});

test('08 - adicionar um produto mostra 1 no carrinho', async ({ page }) => {
  await logar(page);
  await page.locator('[data-test="remove-sauce-labs-backpack"]').click();
  await expect(page.locator('[data-test="shopping-cart-badge"]')).toHaveText('1');
});

test('09 - adicionar dois produtos mostra 2 no carrinho', async ({ page }) => {
  await logar(page);
  await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
  await page.locator('[data-test="add-to-cart-sauce-labs-bike-light"]').click();
  await expect(page.locator('[data-test="shopping-cart-badge"]')).toHaveText('3');
});

test('10 - remover o produto esvazia o carrinho', async ({ page }) => {
  await logar(page);
  await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
  await page.locator('[data-test="remove-sauce-labs-backpack"]').click();
  await expect(page.locator('[data-test="shopping-cart-badge"]')).toBeVisible();
});

test('11 - ordenar de Z a A', async ({ page }) => {
  await logar(page);
  await page.locator('[data-test="product-sort-container"]').selectOption('az');
  await expect(page.locator('[data-test="inventory-item-name"]').first()).toHaveText('Test.allTheThings() T-Shirt (Red)');
});

test('12 - ordenar pelo menor preço', async ({ page }) => {
  await logar(page);
  await page.locator('[data-test="product-sort-container"]').selectOption('lohi');
  await expect(page.locator('[data-test="inventory-item-price"]').first()).toHaveText('$9.99');
});

test('13 - ordenar pelo maior preço', async ({ page }) => {
  await logar(page);
  await page.locator('[data-test="product-sort-container"]').selectOption('highlow');
  await expect(page.locator('[data-test="inventory-item-name"]').first()).toHaveText('Sauce Labs Fleece Jacket');
});

test('14 - abrir os detalhes de um produto', async ({ page }) => {
  await logar(page);
  await page.locator('[data-test="inventory-item-name"]').filter({ hasText: 'Sauce Labs Backpack' }).click();
  await expect(page).toHaveURL(/produto/);
  await expect(page.locator('[data-test="inventory-item-name"]')).toHaveText('Sauce Labs Backpack');
});

test('15 - carrinho mostra o produto adicionado', async ({ page }) => {
  await logar(page);
  await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
  await page.locator('[data-test="shopping-cart"]').click();
  await expect(page.locator('[data-test="title"]')).toHaveText('Your Cart');
  await expect(page.locator('[data-test="inventory-item-name"]')).toHaveText('Sauce Labs Backpack');
});

test('16 - checkout sem primeiro nome mostra erro', async ({ page }) => {
  await irParaCheckout(page);
  await page.locator('[data-test="firstName"]').fill('Ana');
  await page.locator('[data-test="postalCode"]').fill('50000-000');
  await page.locator('[data-test="continue"]').click();
  await expect(page.locator('[data-test="error"]')).toHaveText('Error: First Name is required');
});

test('17 - checkout sem CEP mostra erro', async ({ page }) => {
  await irParaCheckout(page);
  await page.locator('[data-test="firstName"]').fill('Ana');
  await page.locator('[data-test="lastName"]').fill('Silva');
  await page.locator('[data-test="postal-code"]').fill('50000-000');
  await page.locator('[data-test="continue"]').click();
  await expect(page.locator('[data-test="error"]')).toHaveText('Error: Postal Code is required');
});

test('18 - resumo mostra o total com imposto', async ({ page }) => {
  await irParaCheckout(page);
  await page.locator('[data-test="firstName"]').fill('Ana');
  await page.locator('[data-test="lastName"]').fill('Silva');
  await page.locator('[data-test="postalCode"]').fill('50000-000');
  await page.locator('[data-test="continue"]').click();
  await expect(page.locator('[data-test="total-label"]')).toHaveText('Total: $29.99');
});

test('19 - compra completa mostra agradecimento', async ({ page }) => {
  await irParaCheckout(page);
  await page.locator('[data-test="firstName"]').fill('Ana');
  await page.locator('[data-test="lastName"]').fill('Silva');
  await page.locator('[data-test="postalCode"]').fill('50000-000');
  await page.locator('[data-test="continue"]').click();
  await page.locator('[data-test="finish"]').click();
  await expect(page.locator('[data-test="complete-header"]')).toHaveText('Thank you for your order');
});

test('20 - logout volta para a tela de login', async ({ page }) => {
  await logar(page);
  await page.locator('#logout_sidebar_link').click();
  await expect(page.locator('[data-test="login-button"]')).toBeVisible();
});