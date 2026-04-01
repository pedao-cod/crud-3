const express = require("express");
const mysql = require("mysql2");
const path = require("path");

const app = express();
const PORT = 3001;

// ──────────────────────────────────────────
// Middlewares
// ──────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

// ──────────────────────────────────────────
// Conexão com o banco de dados
// ──────────────────────────────────────────
const db = mysql.createConnection({
  host: "localhost",
  port: 3307, // ← ADICIONE ESTA LINHA AQUI
  user: "root",
  password: "",
  database: "cadastro_db",
});

db.connect((err) => {
  if (err) {
    console.error("❌ Erro ao conectar ao MySQL:", err.message);
    process.exit(1); // encerra o servidor se não conseguir conectar
  }
  console.log("✅ Conectado ao MySQL com sucesso!");

  // Cria a tabela automaticamente se não existir
  const sql = `
    CREATE TABLE IF NOT EXISTS contatos (
      id         INT AUTO_INCREMENT PRIMARY KEY,
      nome       VARCHAR(100) NOT NULL,
      telefone   VARCHAR(20)  NOT NULL,
      criado_em  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `;
  db.query(sql, (err) => {
    if (err) console.error("❌ Erro ao criar tabela:", err.message);
    else console.log('✅ Tabela "contatos" pronta!');
  });
});

// ──────────────────────────────────────────
// Validação reutilizável
// ──────────────────────────────────────────
function validarContato(nome, telefone) {
  if (!nome || !telefone) {
    return "Nome e telefone são obrigatórios.";
  }
  if (nome.trim().length < 2) {
    return "Nome deve ter pelo menos 2 caracteres.";
  }
  if (telefone.trim().length < 8) {
    return "Telefone deve ter pelo menos 8 dígitos.";
  }
  return null; // sem erros
}

// ──────────────────────────────────────────
// ROTAS DA API
// ──────────────────────────────────────────

// GET /api/contatos — lista todos
app.get("/api/contatos", (req, res) => {
  db.query("SELECT * FROM contatos ORDER BY id DESC", (err, results) => {
    if (err) {
      console.error("Erro ao buscar contatos:", err.message);
      return res.status(500).json({ erro: "Erro interno ao buscar contatos." });
    }
    res.json(results);
  });
});

// POST /api/contatos — cadastra um novo
app.post("/api/contatos", (req, res) => {
  const { nome, telefone } = req.body;

  const erroValidacao = validarContato(nome, telefone);
  if (erroValidacao) {
    return res.status(400).json({ erro: erroValidacao });
  }

  db.query(
    "INSERT INTO contatos (nome, telefone) VALUES (?, ?)",
    [nome.trim(), telefone.trim()],
    (err, result) => {
      if (err) {
        console.error("Erro ao cadastrar:", err.message);
        return res
          .status(500)
          .json({ erro: "Erro interno ao cadastrar contato." });
      }
      res.status(201).json({
        mensagem: "Contato cadastrado com sucesso!",
        id: result.insertId,
      });
    }
  );
});

// PUT /api/contatos/:id — edita um contato
app.put("/api/contatos/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const { nome, telefone } = req.body;

  if (isNaN(id)) {
    return res.status(400).json({ erro: "ID inválido." });
  }

  const erroValidacao = validarContato(nome, telefone);
  if (erroValidacao) {
    return res.status(400).json({ erro: erroValidacao });
  }

  db.query(
    "UPDATE contatos SET nome = ?, telefone = ? WHERE id = ?",
    [nome.trim(), telefone.trim(), id],
    (err, result) => {
      if (err) {
        console.error("Erro ao editar:", err.message);
        return res
          .status(500)
          .json({ erro: "Erro interno ao editar contato." });
      }
      if (result.affectedRows === 0) {
        return res.status(404).json({ erro: "Contato não encontrado." });
      }
      res.json({ mensagem: "Contato atualizado com sucesso!" });
    }
  );
});

// DELETE /api/contatos/:id — exclui um contato
app.delete("/api/contatos/:id", (req, res) => {
  const id = parseInt(req.params.id);

  if (isNaN(id)) {
    return res.status(400).json({ erro: "ID inválido." });
  }

  db.query("DELETE FROM contatos WHERE id = ?", [id], (err, result) => {
    if (err) {
      console.error("Erro ao excluir:", err.message);
      return res.status(500).json({ erro: "Erro interno ao excluir contato." });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ erro: "Contato não encontrado." });
    }
    res.json({ mensagem: "Contato excluído com sucesso!" });
  });
});

// ──────────────────────────────────────────
// Middleware de erro global (última defesa)
// ──────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error("Erro não tratado:", err.stack);
  res.status(500).json({ erro: "Algo inesperado aconteceu no servidor." });
});

// ──────────────────────────────────────────
// Iniciar servidor
// ──────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
});
