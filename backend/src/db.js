// Banco de dados SQLite (embutido no Node.js, não precisa instalar nada) e regras de negócio.
import { DatabaseSync } from "node:sqlite";

const banco = new DatabaseSync(process.env.DB_ARQUIVO || "labsenha.db");

banco.exec(`
  CREATE TABLE IF NOT EXISTS senhas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    dia TEXT NOT NULL,
    tipo TEXT NOT NULL CHECK (tipo IN ('SP', 'SG', 'SE')),
    seq INTEGER NOT NULL,
    codigo TEXT NOT NULL UNIQUE,
    estado TEXT NOT NULL DEFAULT 'AGUARDANDO',
    guiche INTEGER,
    vezes INTEGER NOT NULL DEFAULT 0,
    emitida_em TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS chamadas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    senha_id INTEGER NOT NULL REFERENCES senhas(id),
    dia TEXT NOT NULL,
    codigo TEXT NOT NULL,
    tipo TEXT NOT NULL,
    guiche INTEGER NOT NULL,
    ultima INTEGER NOT NULL DEFAULT 0,
    chamada_em TEXT NOT NULL
  );
`);

function hoje() {
  const d = new Date();
  const dois = (n) => String(n).padStart(2, "0");
  return dois(d.getFullYear() % 100) + dois(d.getMonth() + 1) + dois(d.getDate());
}

function falha(status, mensagem) {
  const erro = new Error(mensagem);
  erro.status = status;
  return erro;
}

function transacao(funcao) {
  banco.exec("BEGIN");
  try {
    const resultado = funcao();
    banco.exec("COMMIT");
    return resultado;
  } catch (erro) {
    banco.exec("ROLLBACK");
    throw erro;
  }
}

function validarGuiche(guiche) {
  if (!Number.isInteger(guiche) || guiche < 1 || guiche > 3) {
    throw falha(400, "Guichê inválido");
  }
}

function senhaDoGuiche(guiche) {
  return banco
    .prepare("SELECT * FROM senhas WHERE dia = ? AND estado = 'CHAMADA' AND guiche = ?")
    .get(hoje(), guiche);
}

function registrarChamada(senha, guiche, ultima) {
  banco
    .prepare(
      "INSERT INTO chamadas (senha_id, dia, codigo, tipo, guiche, ultima, chamada_em) VALUES (?, ?, ?, ?, ?, ?, ?)"
    )
    .run(senha.id, senha.dia, senha.codigo, senha.tipo, guiche, ultima ? 1 : 0, new Date().toISOString());
}

export function bancoOk() {
  banco.prepare("SELECT 1").get();
  return true;
}

export function emitir(tipo) {
  if (!["SP", "SG", "SE"].includes(tipo)) throw falha(400, "Tipo de senha inválido");
  const agora = new Date();
  const hora = agora.getHours();
  if (process.env.VALIDAR_EXPEDIENTE === "true" && (hora < 7 || hora >= 17)) {
    throw falha(403, "FECHADO");
  }
  return transacao(() => {
    const dia = hoje();
    const { proximo } = banco
      .prepare("SELECT COALESCE(MAX(seq), 0) + 1 AS proximo FROM senhas WHERE dia = ? AND tipo = ?")
      .get(dia, tipo);
    const codigo = dia + "-" + tipo + String(proximo).padStart(3, "0");
    banco
      .prepare("INSERT INTO senhas (dia, tipo, seq, codigo, emitida_em) VALUES (?, ?, ?, ?, ?)")
      .run(dia, tipo, proximo, codigo, agora.toISOString());
    return { codigo, tipo, hora: agora.toLocaleTimeString("pt-BR") };
  });
}

export function estado() {
  const dia = hoje();
  const fila = banco
    .prepare("SELECT codigo, tipo FROM senhas WHERE dia = ? AND estado = 'AGUARDANDO' ORDER BY id")
    .all(dia);
  const chamadas = banco
    .prepare("SELECT id, codigo, tipo, guiche, ultima FROM chamadas WHERE dia = ? ORDER BY id DESC LIMIT 20")
    .all(dia)
    .map((c) => ({ ...c, ultima: c.ultima === 1 }));
  const atual = {};
  const emAtendimento = banco
    .prepare("SELECT codigo, tipo, guiche, vezes FROM senhas WHERE dia = ? AND estado = 'CHAMADA'")
    .all(dia);
  for (const s of emAtendimento) {
    atual[s.guiche] = { codigo: s.codigo, tipo: s.tipo, vezes: s.vezes };
  }
  return { fila, chamadas, atual };
}

// Ordem: SP -> (SE ou SG) -> SP -> (SE ou SG) ...
export function chamarProxima(guiche) {
  validarGuiche(guiche);
  transacao(() => {
    const dia = hoje();
    if (senhaDoGuiche(guiche)) throw falha(409, "Este guichê já está atendendo uma senha");

    const fila = banco
      .prepare("SELECT * FROM senhas WHERE dia = ? AND estado = 'AGUARDANDO' ORDER BY id")
      .all(dia);
    const primeira = (tipo) => fila.find((s) => s.tipo === tipo);
    const comum = primeira("SE") || primeira("SG");
    const prioritaria = primeira("SP");

    const anterior = banco
      .prepare("SELECT tipo FROM chamadas WHERE dia = ? AND ultima = 0 ORDER BY id DESC LIMIT 1")
      .get(dia);
    const vezDaPrioritaria = !anterior || anterior.tipo !== "SP";
    const senha = vezDaPrioritaria ? prioritaria || comum : comum || prioritaria;
    if (!senha) throw falha(404, "Não há senhas na fila");

    banco
      .prepare("UPDATE senhas SET estado = 'CHAMADA', guiche = ?, vezes = 1 WHERE id = ?")
      .run(guiche, senha.id);
    registrarChamada(senha, guiche, false);
  });
  return estado();
}

export function chamarNovamente(guiche) {
  validarGuiche(guiche);
  transacao(() => {
    const senha = senhaDoGuiche(guiche);
    if (!senha) throw falha(409, "Nenhuma senha em atendimento neste guichê");
    if (senha.vezes >= 2) throw falha(409, "A senha já foi chamada duas vezes");
    banco.prepare("UPDATE senhas SET vezes = 2 WHERE id = ?").run(senha.id);
    registrarChamada(senha, guiche, true);
  });
  return estado();
}

export function encerrar(guiche, resultado) {
  validarGuiche(guiche);
  if (!["ATENDIDA", "NAO_COMPARECEU"].includes(resultado)) throw falha(400, "Resultado inválido");
  const senha = senhaDoGuiche(guiche);
  if (!senha) throw falha(409, "Nenhuma senha em atendimento neste guichê");
  if (resultado === "NAO_COMPARECEU" && senha.vezes < 2) {
    throw falha(409, "Chame a senha duas vezes antes de marcar que não compareceu");
  }
  banco.prepare("UPDATE senhas SET estado = ? WHERE id = ?").run(resultado, senha.id);
  return estado();
}
