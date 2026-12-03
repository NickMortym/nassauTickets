import { useEffect, useState } from "react";
import { emitir, modoSimulado, NOMES } from "../banco.js";

const MENSAGENS = {
  FECHADO: "Estamos fora do horário de atendimento (7h às 17h).",
  OFFLINE: "Sistema fora do ar. Procure a recepção.",
  ERRO: "Não foi possível emitir a senha. Tente novamente.",
};

export default function Totem() {
  const [senha, setSenha] = useState(null);
  const [aviso, setAviso] = useState("");
  const [carregando, setCarregando] = useState(false);

  // volta para a tela inicial do totem depois de 10 segundos
  useEffect(() => {
    if (!senha) return;
    const timer = setTimeout(() => setSenha(null), 10000);
    return () => clearTimeout(timer);
  }, [senha]);

  async function pegar(tipo) {
    setAviso("");
    setCarregando(true);
    try {
      setSenha(await emitir(tipo));
    } catch (e) {
      setAviso(MENSAGENS[e.message] || MENSAGENS.ERRO);
    }
    setCarregando(false);
  }

  if (senha) {
    return (
      <main className="tela">
        <h1>Sua senha</h1>
        <div className="cartao">
          <p className="codigo">{senha.codigo}</p>
          <p>{NOMES[senha.tipo]} · emitida às {senha.hora}</p>
        </div>
        <p>Aguarde ser chamado no painel.</p>
        <button className="botao" onClick={() => setSenha(null)}>Nova senha</button>
      </main>
    );
  }

  return (
    <main className="tela">
      <h1>Retire sua senha</h1>
      {modoSimulado() && <p className="aviso">Modo de teste: {modoSimulado()}</p>}
      {aviso && <p className="alerta" role="alert">{aviso}</p>}
      <button className="botao" disabled={carregando} onClick={() => pegar("SP")}>
        Prioritária (SP)
      </button>
      <button className="botao" disabled={carregando} onClick={() => pegar("SG")}>
        Geral (SG)
      </button>
      <button className="botao" disabled={carregando} onClick={() => pegar("SE")}>
        Retirada de exames (SE)
      </button>
      {carregando && <p>Emitindo senha...</p>}
      <a href="#/">Voltar ao início</a>
    </main>
  );
}
