# Sistema de Controle de Estoque

> API REST desenvolvida para a disciplina de Backend do IFRS - Campus Rio Grande.
> Permite gerenciar produtos, categorias, fornecedores, usuários e as movimentações
> (entradas/saídas) de estoque, usando NestJS, Prisma ORM e PostgreSQL (Neon).

## Tecnologias utilizadas
- Node.js, NestJS, Prisma ORM 7.10.0, PostgreSQL (Neon)
- JWT (@nestjs/jwt), Bcrypt, class-validator / class-transformer

## Pré-requisitos
Node.js 20+, npm, Git e conta no Neon.

## Instalação
```bash
git clone https://github.com/usuario/repositorio.git
cd repositorio
npm install
```

## Variáveis de ambiente
Crie um `.env` (modelo em `.env.example`):
```env
DATABASE_URL="postgresql://usuario:senha@host/database?sslmode=require"
JWT_SECRET="uma_chave_super_secreta"
PORT=3000
```

## Migrações
```bash
npx prisma migrate dev --name init
npx prisma generate
```

## Executando
```bash
npm run start:dev
```
A API fica em `http://localhost:3000`.

## Modelagem (DER resumido)
| Relacionamento | Tipo |
|---|---|
| Usuario — Perfil | 1:1 |
| Categoria — Produto | 1:N |
| Usuario — Movimentacao | 1:N |
| Produto — Movimentacao | 1:N |
| Produto — Fornecedor | N:N (implícita) |

## Estrutura do projeto
```
src/
├── auth/          (module, controller, service, guard, decorator, dto)
├── prisma/        (module, service)
├── common/        (prisma-errors.ts)
├── usuarios/      perfis/     categorias/
├── fornecedores/  produtos/   movimentacoes/
├── relatorios/
├── app.module.ts
└── main.ts
prisma/ (schema.prisma, migrations/)
prisma.config.ts
```

## Autenticação
Fluxo: registrar → logar → receber o token → enviar `Authorization: Bearer SEU_TOKEN`.
O `AuthGuard` é global (`APP_GUARD`); somente rotas com `@Public()` ficam abertas.

## Rotas da API
| Método | Rota | Descrição | Pública? |
|---|---|---|---|
| POST | /auth/register | Cadastro de usuário | Sim |
| POST | /auth/login | Login (retorna JWT) | Sim |
| GET | /auth/me | Usuário logado | Não |
| POST/GET | /usuarios | Cria / lista usuários | Não |
| GET/PATCH/DELETE | /usuarios/:id | Busca / atualiza / remove | Não |
| POST/GET | /perfis | Cria / lista perfis | Não |
| GET/PATCH/DELETE | /perfis/:id | Busca / atualiza / remove | Não |
| POST/GET | /categorias | Cria / lista categorias | Não |
| GET/PATCH/DELETE | /categorias/:id | Busca / atualiza / remove | Não |
| POST/GET | /fornecedores | Cria / lista fornecedores | Não |
| GET/PATCH/DELETE | /fornecedores/:id | Busca / atualiza / remove | Não |
| POST/GET | /produtos | Cria / lista produtos (`?nome=`) | Não |
| GET/PATCH/DELETE | /produtos/:id | Busca / atualiza / remove | Não |
| POST/GET | /movimentacoes | Registra entrada/saída / lista (`?tipo=`) | Não |
| GET | /movimentacoes/:id | Busca movimentação | Não |
| GET | /relatorios/movimentacoes-detalhadas | Consulta avançada (5 tabelas) | Não |
| GET | /relatorios/estoque-baixo?limite=5 | Produtos com estoque baixo | Não |
| GET | /relatorios/dashboard | Totais do sistema | Não |

## Regras de negócio
- Não permite estoque negativo (cadastro e saída com quantidade maior que o estoque → 400).
- Movimentação usa `$transaction`: registra o histórico e atualiza o estoque de forma atômica.
- Um usuário só pode ter um perfil (409).
- Não é possível excluir produto com movimentações, categoria com produtos ou usuário com movimentações (409).
- E-mail, CNPJ e nome de categoria são únicos (409).

## Consulta avançada
`GET /relatorios/movimentacoes-detalhadas` retorna movimentações com usuário, produto,
categoria e fornecedores.

## Exemplos (corpo JSON)
```json
POST /categorias       { "nome": "Ferramentas" }
POST /fornecedores     { "nome": "Forte Ltda", "cnpj": "12345678000199" }
POST /produtos         { "nome": "Martelo", "preco": 29.9, "estoque": 10, "categoriaId": 1, "fornecedorIds": [1] }
POST /movimentacoes    { "produtoId": 1, "tipo": "SAIDA", "quantidade": 3 }
```

## Frontend (opcional)
Abra `frontend/index.html` no navegador com a API rodando.
Se a API usar outra porta, altere a constante `API` no início do script do arquivo.

## Testando a API
Insomnia, Postman ou Thunder Client (VSCode). Sem token → 401; dados inválidos → 400.

## Integrantes
- Ariel Soares Rodrigues

