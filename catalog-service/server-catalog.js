require("dotenv").config();

const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const jwt = require("jsonwebtoken");
const mysql = require("mysql2/promise");

const app = express();
app.use(cors());
app.use(bodyParser.json());

const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || "segredo-forte";


const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_DATABASE || "farmacia",
});


async function inicializarBanco() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS Produto (
      id INT NOT NULL AUTO_INCREMENT,
      nome VARCHAR(255),
      preco DECIMAL(10,2),
      imagem VARCHAR(255),
      descricao TEXT,
      avaliacao INT,
      PRIMARY KEY (id)
    ) ENGINE=InnoDB;
  `);

  
  const [rows] = await pool.query("SELECT COUNT(*) AS total FROM Produto");
  if (rows[0].total === 0) {
    await pool.query(`
      INSERT INTO Produto (nome, preco, imagem, descricao, avaliacao) VALUES
      ('Protetor Solar FPS 50 Bioré UV Perfect Milk 40ml', 74.99, 'assets/protetor.png', 'Proteção solar facial leve e duradoura.', 4),
      ('Cimegripe 20 cápsulas', 12.90, 'assets/Cimegripe.png', 'Alívio rápido dos sintomas da gripe.', 5),
      ('Cremer Fita Microporosa 25mm x 4,5m', 22.31, 'assets/cremer.png', 'Fita adesiva microporosa para curativos.', 4),
      ('Pasta de dente Colgate Tripla ação', 8.35, 'assets/colgate.jpg', 'Pasta de dentes', 4),
      ('Tylenol', 5.37, 'assets/tylenol.jpg', 'Remédio para dor de cabeça', 5),
      ('Shampoo Head and Shoulders', 18.35, 'assets/shampoo.jpg', 'Shampoo anti caspas', 4),
      ('Redoxon', 7.35, 'assets/redoxon.jpg', 'Vitamina C', 4)
    `);
  }

  console.log("✅ Tabela Produto verificada.");
}

inicializarBanco().catch((err) => {
  console.error("Erro ao inicializar banco de catálogo:", err);
  process.exit(1);
});


function autenticar(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).json({ erro: "Token ausente." });

  const token = auth.split(" ")[1];
  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ erro: "Token inválido." });
    req.user = user;
    next();
  });
}


app.get("/produtos", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM Produto");
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: "Erro ao listar produtos" });
  }
});

app.get("/produtos/search", async (req, res) => {
  const termo = req.query.q || "";
  try {
    const [rows] = await pool.query(
      "SELECT * FROM Produto WHERE nome LIKE ?",
      [`%${termo}%`]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: "Erro na busca de produtos" });
  }
});


let carrinho = [];

app.get("/carrinho", (req, res) => res.json(carrinho));

app.post("/carrinho", (req, res) => {
  const produto = req.body;
  const existente = carrinho.find((p) => p.id === produto.id);
  if (existente) existente.quantidade += 1;
  else carrinho.push({ ...produto, quantidade: 1 });
  res.json(carrinho);
});

app.put("/carrinho/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const { delta } = req.body;
  carrinho = carrinho.map((p) =>
    p.id === id ? { ...p, quantidade: Math.max(1, p.quantidade + delta) } : p
  );
  res.json(carrinho);
});

app.delete("/carrinho/:id", (req, res) => {
  const id = parseInt(req.params.id);
  carrinho = carrinho.filter((p) => p.id !== id);
  res.json(carrinho);
});

app.listen(PORT, () => {
  console.log(`📦 Catalog-service rodando em http://localhost:${PORT}`);
});
