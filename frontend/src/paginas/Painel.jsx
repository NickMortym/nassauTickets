import { useEffect, useRef, useState } from "react";
import { anunciar, modoSimulado, NOMES } from "../banco.js";
import useEstado from "../useEstado.js";

export default function Painel() {
  const { dados, erro } = useEstado();
  const [som, setSom] = useState(false);
  const atual = dados.chamadas[0];
  const ultimoId = useRef(atual ? atual.id : 0);

  // quando surge uma chamada nova, toca o aviso e fala a senha
  useEffect(() => {
    if (atual && atual.id !== ultimoId.current) {
      ultimoId.current = atual.id;
      if (som) anunciar(atual);
    }
  }, [atual, som]);

  if (modoSimulado() === "fechado") {
    return (
      <main className="tela">
        <h1>Fora do expediente</h1>
        <p>Atendimento de 7h às 17h.</p>
      </main>
    );
  }

  return (
    <main className="tela painel">
      <h1>Painel de chamadas</h1>
      {erro && (
        <p className="alerta" role="alert">
          Sem conexão. Mostrando a última chamada recebida.
        </p>
      )}
      {atual ? (
        <div className="cartao grande" aria-live="assertive">
          {atual.ultima && <p className="ultima">Última chamada</p>}
          <p className="codigo">{atual.codigo}</p>
          <p>{NOMES[atual.tipo]} · Guichê {atual.guiche}</p>
        </div>
      ) : (
        <p>Nenhuma senha chamada ainda.</p>
      )}

      <h2>Chamadas anteriores</h2>
      <ul className="historico">
        {dados.chamadas.slice(1, 6).map((c) => (
          <li key={c.id}>
            {c.codigo} · Guichê {c.guiche}
          </li>
        ))}
      </ul>

      <button className="botao" onClick={() => setSom(!som)}>
        {som ? "Desativar som" : "Ativar som"}
      </button>
    </main>
  );
}
