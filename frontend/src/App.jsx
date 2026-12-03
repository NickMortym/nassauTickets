import { useEffect, useState } from "react";
import Totem from "./paginas/Totem.jsx";
import Painel from "./paginas/Painel.jsx";
import Guiche from "./paginas/Guiche.jsx";

function Inicio() {
  return (
    <main className="tela">
      <h1>LabSenha</h1>
      <p>Controle de atendimento do laboratório</p>
      <a className="botao" href="#/totem">Totem do cliente</a>
      <a className="botao" href="#/painel">Painel de chamadas</a>
      <a className="botao" href="#/guiche">Guichê do atendente</a>
    </main>
  );
}

export default function App() {
  const [rota, setRota] = useState(window.location.hash);

  useEffect(() => {
    const mudar = () => setRota(window.location.hash);
    window.addEventListener("hashchange", mudar);
    return () => window.removeEventListener("hashchange", mudar);
  }, []);

  if (rota === "#/totem") return <Totem />;
  if (rota === "#/painel") return <Painel />;
  if (rota === "#/guiche") return <Guiche />;
  return <Inicio />;
}
