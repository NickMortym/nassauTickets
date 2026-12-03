// Comunicação com a API do backend + aviso sonoro do painel.
const BASE = import.meta.env.VITE_API_URL || "/api";

export const NOMES = { SP: "Prioritária", SG: "Geral", SE: "Exames" };

// Modos de teste: acrescente ?simular=fechado (ou erro, lento, offline) no endereço
export function modoSimulado() {
  return new URLSearchParams(window.location.search).get("simular");
}

async function chamar(caminho, metodo = "GET", corpo) {
  if (modoSimulado() === "offline") throw new Error("OFFLINE");
  let resposta;
  try {
    resposta = await fetch(BASE + caminho, {
      method: metodo,
      headers: { "Content-Type": "application/json" },
      body: corpo ? JSON.stringify(corpo) : undefined,
      signal: AbortSignal.timeout(8000),
    });
  } catch {
    throw new Error("OFFLINE");
  }
  const dados = await resposta.json().catch(() => ({}));
  if (!resposta.ok) throw new Error(dados.erro || "ERRO");
  return dados;
}

export async function emitir(tipo) {
  const modo = modoSimulado();
  if (modo === "lento") await new Promise((ok) => setTimeout(ok, 3000));
  if (modo === "fechado") throw new Error("FECHADO");
  if (modo === "erro") throw new Error("ERRO");
  return chamar("/tickets", "POST", { tipo });
}

export const estado = () => chamar("/estado");
export const chamarProxima = (guiche) => chamar("/guiches/" + guiche + "/proxima", "POST");
export const chamarNovamente = (guiche) => chamar("/guiches/" + guiche + "/novamente", "POST");
export const encerrar = (guiche, resultado) =>
  chamar("/guiches/" + guiche + "/encerrar", "POST", { resultado });

// Aviso sonoro + voz em português
export function anunciar(chamada) {
  try {
    const audio = new AudioContext();
    const tom = audio.createOscillator();
    tom.connect(audio.destination);
    tom.frequency.value = 880;
    tom.start();
    tom.stop(audio.currentTime + 0.3);
  } catch {
    // sem áudio disponível
  }
  const numero = chamada.codigo.slice(-3).split("").join(" ");
  const fala = new SpeechSynthesisUtterance(
    "Senha " + NOMES[chamada.tipo] + ", " + numero + ", guichê " + chamada.guiche
  );
  fala.lang = "pt-BR";
  setTimeout(() => window.speechSynthesis.speak(fala), 400);
}
