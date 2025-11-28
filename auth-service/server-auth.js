require("dotenv").config();

const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const mysql = require("mysql2/promise");

const app = express();
app.use(cors());
app.use(bodyParser.json());

const PORT = process.env.PORT || 4000;
const JWT_SECRET = process.env.JWT_SECRET || "segredo-forte";


const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_DATABASE || "farmacia",
});


async function inicializarBanco() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS Usuario (
      idUsuario INT NOT NULL AUTO_INCREMENT,
      nome VARCHAR(100) NOT NULL,
      email VARCHAR(100) NOT NULL UNIQUE,
      senha VARCHAR(255) NOT NULL,
      PRIMARY KEY (idUsuario)
    ) ENGINE=InnoDB;
  `);
  console.log("✅ Tabela Usuario verificada.");
}

inicializarBanco().catch((err) => {
  console.error("Erro ao inicializar banco de autenticação:", err);
  process.exit(1);
});




app.post("/register", async (req, res) => {
  try {
    const { nome, email, senha } = req.body;

    if (!nome || !email || !senha) {
      return res
        .status(400)
        .json({ erro: "Nome, e-mail e senha são obrigatórios." });
    }

    const senhaHash = await bcrypt.hash(senha, 10);

    const [resultado] = await pool.query(
      "INSERT INTO Usuario (nome, email, senha) VALUES (?, ?, ?)",
      [nome, email, senhaHash]
    );

    res.status(201).json({
      sucesso: true,
      usuario: { id: resultado.insertId, nome, email },
    });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(400).json({ erro: "E-mail já cadastrado." });
    }
    console.error("Erro no cadastro:", err);
    res.status(500).json({ erro: "Erro ao cadastrar usuário." });
  }
});


app.post("/login", async (req, res) => {
  try {
    const { email, senha } = req.body;

    if (!email || !senha) {
      return res.status(400).json({ erro: "Informe e-mail e senha." });
    }

    const [rows] = await pool.query(
      "SELECT * FROM Usuario WHERE email = ?",
      [email]
    );
    const usuario = rows[0];

    if (!usuario) {
      return res.status(400).json({ erro: "Usuário não encontrado." });
    }

    const senhaCorreta = await bcrypt.compare(senha, usuario.senha);
    if (!senhaCorreta) {
      return res.status(401).json({ erro: "Senha incorreta." });
    }

    const token = jwt.sign(
      { id: usuario.idUsuario, nome: usuario.nome, email: usuario.email },
      JWT_SECRET,
      { expiresIn: "6h" }
    );

    res.json({
      sucesso: true,
      token,
      usuario: {
        id: usuario.idUsuario,
        nome: usuario.nome,
        email: usuario.email,
      },
    });
  } catch (err) {
    console.error("Erro no login:", err);
    res.status(500).json({ erro: "Erro ao autenticar usuário." });
  }
});

app.listen(PORT, () => {
  console.log(`🧩 Auth-service rodando em http://localhost:${PORT}`);
});
