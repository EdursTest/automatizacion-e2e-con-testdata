const { test, expect } = require('@playwright/test');

test.use({
  launchOptions: {
    slowMo: 1000,
  }
});

  // Funcion reutilizable para no repetir el login
async function iniciarSesion(page, usuario, password) {
  await page.goto('https://www.saucedemo.com/');
  // Espera explicita: esperar a que cargue el campo de usuario
  await page.waitForSelector('[data-test="username"]');
  await page.fill('[data-test="username"]', usuario);
  await page.fill('[data-test="password"]', password);
  await page.click('[data-test="login-button"]');
}

test('1. Login exitoso - carga el inventario', async ({ page }) => {
  await iniciarSesion(page, 'standard_user', 'secret_sauce');

  // Espera explicita + asercion
  await expect(page.locator('[data-test="title"]')).toBeVisible();
  await expect(page.locator('[data-test="title"]')).toHaveText('Products');
  await page.click('#react-burger-menu-btn');
  await page.click('[data-test="logout-sidebar-link"]');
});

test('2. Escenario negativo - contrasena incorrecta', async ({ page }) => {
  await iniciarSesion(page, 'standard_user', 'ultrasist');

  // Validar el texto EXACTO del error
  const mensajeError = page.locator('[data-test="error"]');
  await expect(mensajeError).toBeVisible();
  await expect(mensajeError).toHaveText('Epic sadface: Username and password do not match any user in this service');
});

test('3. Agregar al carrito y validar nombre y precio', async ({ page }) => {
  await iniciarSesion(page, 'standard_user', 'secret_sauce');
  await expect(page.locator('[data-test="title"]')).toHaveText('Products');

  // Agregar la mochila
  await page.click('[data-test="add-to-cart-sauce-labs-backpack"]');
  await expect(page.locator('[data-test="shopping-cart-badge"]')).toHaveText('1');

  // Navegar al carrito
  await page.click('[data-test="shopping-cart-link"]');

  // Espera explicita a que cargue el carrito
  await page.waitForSelector('[data-test="inventory-item-name"]');

  // Validar que el nombre y precio coinciden con lo seleccionado
  await expect(page.locator('[data-test="inventory-item-name"]')).toHaveText('Sauce Labs Backpack');
  await expect(page.locator('[data-test="inventory-item-price"]')).toHaveText('$29.99');
});