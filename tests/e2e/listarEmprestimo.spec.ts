import { test, expect } from '@playwright/test';
import { login, loginNoNavegador, criarlivro, apagarlivro } from '../Support/api-helpers';
import { admin, leitor, novolivro } from '../Support/dados';

test.use({ baseURL: 'http://localhost:3000' });

let tokenAdmin: string;
let livro: number | undefined;

test.beforeEach(async ({ request, page }) => {
  livro = undefined; // zera o id do teste anterior (no mesmo worker)
  tokenAdmin = await login(request, admin.email, admin.senha);
  livro = await criarlivro(request, tokenAdmin, novolivro(2));
  await loginNoNavegador(page, request, leitor.email, leitor.senha);
});

test('livro criado pela API aparece na listagem', async ({ page }) => {
  await page.goto('/livros');

  await expect(page.getByTestId(`livro-linha-${livro}`)).toBeVisible();
  await expect(page.getByTestId(`livro-titulo-${livro}`)).toHaveText('Livro do Teste');
  await expect(page.getByTestId(`livro-autor-${livro}`)).toHaveText('Autora Inventada');
  await expect(page.getByTestId(`livro-disponibilidade-${livro}`)).toHaveText('Disponível');
});

test.afterEach(async ({ request }) => {
  // Se o setup falhou antes de criar o livro, não há nada para apagar
  if (livro === undefined) return;

  // Teardown: apaga o livro criado no setup para o próximo teste começar do zero
  await apagarlivro(request, tokenAdmin, livro);
});
