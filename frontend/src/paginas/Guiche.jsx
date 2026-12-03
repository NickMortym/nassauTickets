import { useState } from "react";
import { chamarProxima, chamarNovamente, encerrar } from "../banco.js";
import useEstado from "../useEstado.js";

export default function Guiche() {
  const [guiche, setGuiche] = useState(1);
  const [aviso, setAviso] = useState("");
  const { dados, erro, atualizar } = useEstado();
  const atual = dados.atual[guiche];

  async function agir(acao, ...extras) {
    setAviso("");
    try {
      await acao(guiche, ...extras);
    } catch (e) {
      setAviso(e.message === "OFFLINE" ? "Sistema fora do ar." : e.message);
    }
    atualizar();
  }

  return (
    <main className="tela">
      <h1>Guichê do atendente</h1>
      <label>
        Guichê:{" "}
        <select value={guiche} onChange={(e) => setGuiche(Number(e.target.value))}>
          <option value={1}>1</option>
          <option value={2}>2</option>
          <option value={3}>3</option>
        </select>
      </label>
      {(erro || aviso) && (
        <p className="alerta" role="alert">
          {aviso || "Sistema fora do ar."}
        </p>
      )}
      <p>Senhas na fila: {dados.fila.length}</p>

      <div className="cartao">
        <p className="codigo">{atual ? atual.codigo : "Livre"}</p>
        {atual && <p>Chamada {atual.vezes} de 2</p>}
      </div>

      <button className="botao" disabled={!!atual || erro} onClick={() => agir(chamarProxima)}>
        Chamar próxima
      </button>
      <button
        className="botao"
        disabled={!atual || atual.vezes >= 2}
        onClick={() => agir(chamarNovamente)}
      >
        Chamar novamente
      </button>
      <button className="botao" disabled={!atual} onClick={() => agir(encerrar, "ATENDIDA")}>
        Finalizar atendimento
      </button>
      <button
        className="botao"
        disabled={!atual || atual.vezes < 2}
        onClick={() => agir(encerrar, "NAO_COMPARECEU")}
      >
        Cliente não compareceu
      </button>
      <a href="#/">Voltar ao início</a>
    </main>
  );
}
