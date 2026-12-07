# Atividade: testando a API da Biblioteca com Playwright

Testes e2e da API da Biblioteca com o padrão **setup via API → ação na tela → teardown via API**.

## O que foi feito

### Missão 1: teardown no teste de listagem
Arquivo: `tests/e2e/listarEmprestimo.spec.ts`

O teste cria um livro pela API no `beforeEach`, mas não apagava esse livro depois. Como o ISBN é fixo, a segunda execução falhava com **409 (Conflito)**. O `afterEach` foi completado com a função `apagarlivro` (de `tests/Support/api-helpers.ts`), e agora o teste passa todas as vezes.

### Missão 2: teste de empréstimo pela tela
Arquivo: `tests/e2e/emprestarLivro.spec.ts`

- **Setup:** cria pela API um livro com 1 exemplar e faz o login do leitor no navegador.
- **Teste:** clica em "Emprestar" e confere a mensagem de sucesso e o livro como "Indisponível".
- **Teardown:**
  1. Como o empréstimo foi feito pela tela, o teste não sabe o id dele. O id é buscado com `buscaremprestimoativo`.
  2. O empréstimo é apagado **antes** do livro, porque a API não deixa excluir um livro com empréstimo ativo.

## O que acontece quando não existe teardown

Sem teardown, os dados que um teste cria continuam no sistema depois que ele termina, e por isso a próxima execução já começa com o ambiente sujo e falha (aqui, com 409 por ISBN duplicado). Os testes passam a depender da ordem e do histórico, e não só do código.

## Como rodar

1. Suba a API da Biblioteca em `http://localhost:3000` (`npm install` e `npm run dev` no projeto da API).
2. Nesta pasta:

```bash
npm install
npx playwright install chromium
npx playwright test --project=e2e --repeat-each=5 --workers=1
```
