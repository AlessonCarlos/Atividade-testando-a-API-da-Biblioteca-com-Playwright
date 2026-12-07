import { test, expect } from '@playwright/test';
import {
  login,
  loginNoNavegador,
  criarlivro,
  apagarlivro,
  buscaremprestimoativo,
  apagaremprestimo,
} from '../Support/api-helpers';
import { admin, leitor, novolivro } from '../Support/dados';

test.use({ baseURL: 'http://localhost:3000' });

let tokenAdmin: string;
let livro: number | undefined;

test.beforeEach(async ({ request, page }) => {
  livro = undefined; // zera o id do teste anterior (no mesmo worker)
  // Setup pela API: livro com 1 exemplar (depois do empréstimo ele fica indisponível).
  // ISBN diferente do teste de listagem para os dois arquivos poderem rodar em paralelo.
  tokenAdmin = await login(request, admin.email, admin.senha);
  livro = await criarlivro(request, tokenAdmin, novolivro(1, '9780000000002'));
  await loginNoNavegador(page, request, leitor.email, leitor.senha);
});

test('leitor empresta um livro pela tela', async ({ page }) => {
  await page.goto(`/livros/${livro}`);
  await expect(page.getByTestId('livro-disponibilidade')).toHaveText('Disponível');

  await page.getByTestId('botao-emprestar').click();

  await expect(page.getByTestId('mensagem-sucesso')).toHaveText('Empréstimo realizado com sucesso');
  await expect(page.getByTestId('livro-disponibilidade')).toHaveText('Indisponível');
});

test.afterEach(async ({ request }) => {
  // Se o setup falhou antes de criar o livro, não há nada para apagar
  if (livro === undefined) return;

  // 1) O empréstimo foi feito pela tela, então o teste não sabe o id dele:
  //    procuramos o empréstimo ativo desse livro pela API.
  const emprestimo = await buscaremprestimoativo(request, tokenAdmin, livro);

  // 2) Apaga o empréstimo PRIMEIRO. A API não deixa excluir um livro
  //    com empréstimo ativo (responde 409).
  //    O "if" cobre o caso de o teste ter falhado antes de emprestar.
  if (emprestimo !== undefined) {
    await apagaremprestimo(request, tokenAdmin, emprestimo);
  }

  // 3) Só agora o livro pode ser apagado.
  await apagarlivro(request, tokenAdmin, livro);
});
