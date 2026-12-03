import express from "express";
import * as banco from "./db.js";

const app = express();
app.use(express.json());

// Executa a função e devolve o resultado em JSON (ou o erro com o status certo)
const rota = (funcao, status = 200) => (req, res) => {
  try {
    res.status(status).json(funcao(req));
  } catch (erro) {
    res.status(erro.status || 500).json({ erro: erro.message });
  }
};

app.get("/api/health", rota(() => ({ status: "ok", banco: banco.bancoOk() ? "conectado" : "erro" })));
app.post("/api/tickets", rota((req) => banco.emitir(req.body?.tipo), 201));
app.get("/api/estado", rota(() => banco.estado()));
app.post("/api/guiches/:n/proxima", rota((req) => banco.chamarProxima(Number(req.params.n))));
app.post("/api/guiches/:n/novamente", rota((req) => banco.chamarNovamente(Number(req.params.n))));
app.post(
  "/api/guiches/:n/encerrar",
  rota((req) => banco.encerrar(Number(req.params.n), req.body?.resultado))
);

const porta = process.env.PORT || 3001;
app.listen(porta, () => console.log("API do LabSenha rodando em http://localhost:" + porta));
