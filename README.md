# Projeto CRUD — Node.js + Express + MySQL

## Estrutura de arquivos

```
projeto-crud/
├── server.js          ← backend (Express + MySQL)
├── package.json
└── public/
    ├── index.html     ← página principal
    ├── style.css      ← estilos
    └── script.js      ← lógica do frontend
```

---

## Passo a passo para rodar

### 1. Criar o banco de dados no MySQL

Abra o MySQL (Workbench ou terminal) e execute:

```sql
CREATE DATABASE cadastro_db;
```

> A tabela `contatos` é criada automaticamente pelo servidor ao iniciar.

---

### 2. Configurar a conexão

Abra `server.js` e edite as linhas:

```js
const db = mysql.createConnection({
  host:     'localhost',
  user:     'root',
  password: 'sua_senha',   // ← sua senha aqui
  database: 'cadastro_db'
});
```

---

### 3. Instalar as dependências

No terminal, dentro da pasta do projeto:

```bash
npm install
```

---

### 4. Iniciar o servidor

```bash
node server.js
```

Você verá:
```
✅ Conectado ao MySQL com sucesso!
✅ Tabela "contatos" pronta!
🚀 Servidor rodando em http://localhost:3000
```

---

### 5. Abrir no navegador

Acesse: **http://localhost:3000**

---

## Rotas da API

| Método | Rota                  | Ação             |
|--------|-----------------------|------------------|
| GET    | /api/contatos         | Lista todos      |
| POST   | /api/contatos         | Cadastra novo    |
| PUT    | /api/contatos/:id     | Edita por ID     |
| DELETE | /api/contatos/:id     | Exclui por ID    |
