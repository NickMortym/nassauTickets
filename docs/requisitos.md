# Requisitos do LabSenha

Autor: Nicolas de Almeida Galiza (matrícula 01893503)

## Funcionais
- RF01: o cliente emite senha SP, SG ou SE no totem, sem login.
- RF02: a senha segue o padrão YYMMDD-PPSQ, com sequência diária por tipo.
- RF03: o painel mostra a chamada atual e as últimas chamadas, sem mostrar a próxima.
- RF04: a chamada toca um aviso sonoro e fala tipo, senha e guichê.
- RF05: na rechamada, o painel mostra "Última chamada".
- RF06: o guichê chama a próxima senha seguindo a ordem SP, SE/SG, SP, SE/SG.
- RF07: a senha é chamada no máximo duas vezes.
- RF08: fora do expediente (7h às 17h) o totem não emite senhas.

## Não funcionais
- Acessibilidade: botões grandes, contraste alto, voz e texto na chamada.
- Disponibilidade: mensagens claras em caso de erro e painel mantém a última chamada se o sistema cair.
- LGPD: nenhum dado pessoal do cliente é coletado.

## Banco de dados
- Tabela `senhas`: código (YYMMDD-PPSQ), tipo, sequência diária, estado, guichê e número de chamadas.
- Tabela `chamadas`: histórico de chamadas e rechamadas de cada dia.
- Estados da senha: AGUARDANDO, CHAMADA, ATENDIDA e NAO_COMPARECEU.
- Senhas que sobram na fila ao fim do dia não são mais consideradas no dia seguinte (descarte).

## API
- Detalhes das rotas no README.md.
