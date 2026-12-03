import { useEffect, useState } from "react";
import { estado } from "./banco.js";

const VAZIO = { fila: [], chamadas: [], atual: {} };

// Pergunta o estado ao backend a cada 2 segundos. Se falhar, mantém o último dado e avisa.
export default function useEstado() {
  const [dados, setDados] = useState(VAZIO);
  const [erro, setErro] = useState(false);

  async function atualizar() {
    try {
      setDados(await estado());
      setErro(false);
    } catch {
      setErro(true);
    }
  }

  useEffect(() => {
    atualizar();
    const timer = setInterval(atualizar, 2000);
    return () => clearInterval(timer);
  }, []);

  return { dados, erro, atualizar };
}
