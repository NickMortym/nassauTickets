# nassauTickets · LabSenha

Sistema de controle de atendimento para um laboratório de análises clínicas. O cliente retira uma senha no **totem**, acompanha a chamada no **painel** e é atendido em um **guichê**.

**Aluno:** Nicolas de Almeida Galiza
**Matrícula:** 01893503

Trabalho acadêmico feito com apoio de IA, tendo como base o projeto nassauTickets indicado pelo professor.

## Funcionalidades

| Tela | Endereço | O que faz |
| ---- | -------- | --------- |
| Início | `#/` | Atalhos para as telas |
| Totem | `#/totem` | Emissão anônima de senha SP, SG e SE, com comprovante |
| Painel | `#/painel` | Chamada atual em destaque, histórico, aviso sonoro, voz em português e "Última chamada" |
| Guichê | `#/guiche` | Chamar próxima, chamar novamente, finalizar e "não compareceu" |

Também trata falhas: fora do expediente, erro ao emitir e sistema fora do ar.

## Regras de negócio

- **Tipos:** `SP` (prioritária), `SG` (geral) e `SE` (retirada de exames).
- **Numeração:** `YYMMDD-PPSQ`. Exemplo: `261202-SG001` é a primeira senha geral de 02/12/2026. A sequência recomeça todo dia.
- **Ordem de atendimento:** SP, depois SE ou SG (SE primeiro), depois SP de novo, e assim por diante. Se uma fila estiver vazia, vale a próxima da regra.
- **Chamadas:** a senha é chamada no máximo 2 vezes. Sem comparecimento, é marcada como não compareceu.
- **Expediente:** das 7h às 17h. O backend só bloqueia fora do horário se for iniciado com `VALIDAR_EXPEDIENTE=true` (por padrão fica liberado, para facilitar os testes).
- **Painel:** não mostra a próxima senha, só as últimas chamadas.
- **Cliente anônimo:** o totem não guarda dados pessoais.

## Tecnologias

| Camada | Tecnologia |
| ------ | ---------- |
| Frontend | React 18, Vite 5, Web Speech API e Web Audio API |
| Backend | Node.js 22.13 ou mais novo, Express 4 |
| Banco de dados | SQLite (embutido no Node.js, arquivo `labsenha.db` criado sozinho) |

## Como rodar

Precisa do [Node.js](https://nodejs.org/) (versão LTS) instalado. Use **dois terminais**.

**Terminal 1: backend**
```
cd backend
npm install
npm start
```

**Terminal 2: frontend**
```
cd frontend
npm install
npm run dev
```

Abra o endereço que aparecer no terminal 2 (normalmente http://localhost:5173). Para ouvir a voz do painel, clique uma vez em "Ativar som". Abra o totem, o painel e o guichê em abas diferentes.

## API do backend

URL base: `http://localhost:3001/api`

| Método | Rota | Descrição |
| ------ | ---- | --------- |
| `GET` | `/health` | Verifica se a API e o banco respondem |
| `POST` | `/tickets` | Emite senha. Corpo: `{ "tipo": "SG" }` |
| `GET` | `/estado` | Fila, últimas chamadas e senhas em atendimento |
| `POST` | `/guiches/:n/proxima` | Chama a próxima senha da fila (guichês 1 a 3) |
| `POST` | `/guiches/:n/novamente` | Chama novamente a senha do guichê |
| `POST` | `/guiches/:n/encerrar` | Encerra. Corpo: `{ "resultado": "ATENDIDA" }` ou `"NAO_COMPARECEU"` |

Variáveis opcionais do backend: `PORT` (padrão 3001), `DB_ARQUIVO` (padrão `labsenha.db`) e `VALIDAR_EXPEDIENTE`.

## Banco de dados

| Tabela | Função |
| ------ | ------ |
| `senhas` | Senhas emitidas, com tipo, sequência do dia, estado (`AGUARDANDO`, `CHAMADA`, `ATENDIDA`, `NAO_COMPARECEU`), guichê e número de chamadas |
| `chamadas` | Histórico de chamadas e rechamadas, usado pelo painel |

## Modos de teste (frontend)

Acrescente `?simular=` logo depois do endereço, antes do `#`:

| Exemplo | Efeito |
| ------- | ------ |
| `http://localhost:5173/?simular=fechado#/totem` | Fora do expediente |
| `http://localhost:5173/?simular=erro#/totem` | Falha ao emitir a senha |
| `http://localhost:5173/?simular=lento#/totem` | Emissão demora 3 segundos |
| `http://localhost:5173/?simular=offline#/painel` | Sistema fora do ar |

Se o backend for desligado de verdade, o painel mantém a última chamada na tela e mostra um aviso.

## Estrutura

```
nassauTickets/
├── backend/
│   ├── package.json
│   └── src/
│       ├── db.js        # banco SQLite e regras de negócio
│       └── server.js    # API Express
├── docs/
│   └── requisitos.md
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── banco.js     # chamadas à API e aviso sonoro
│       ├── useEstado.js
│       ├── estilo.css
│       └── paginas/ (Totem, Painel, Guiche)
├── .gitignore
├── LICENSE
└── README.md
```

## Branches

- `main`: versão estável.
- `dev`: desenvolvimento, integrada à `main` no final.

## Licença

MIT. Veja o arquivo LICENSE.
