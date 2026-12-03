# Controle de Gastos

Aplicação web para controle financeiro pessoal, permitindo registrar receitas e despesas, acompanhar o saldo em tempo real e consultar o histórico de lançamentos.

## Funcionalidades

- **Painel de resumo**: exibição de total de receitas, total de despesas e saldo atual.
- **Cadastro de lançamentos**: criação de transações do tipo `receita` ou `despesa` com descrição, valor, categoria (`Alimentação`, `Moradia`, `Transporte`, `Lazer`, `Saúde`, `Salário`, `Outros`) e data.
- **Histórico**: listagem das transações ordenadas por data e ID mais recentes, com opção para excluir lançamentos.
- **Persistência local**: armazenamento automático em banco SQLite (`financas.db`), criado na inicialização da aplicação.

## Tecnologias Utilizadas

- **Backend**: Python, Flask (`3.1.3`), SQLite (`sqlite3`)
- **Frontend**: HTML5, CSS3, JavaScript (Fetch API)
- **CI**: GitHub Actions (`.github/workflows/test.yml`)

## Estrutura do Projeto

```text
.
├── .github/
│   └── workflows/
│       └── test.yml          # Workflow de CI no GitHub Actions
├── database/
│   └── database.py           # Conexão e operações no SQLite
├── routes/
│   └── routes_server.py      # Rotas da interface e criação de transações
├── static/
│   ├── css/
│   │   └── style.css         # Estilos da aplicação
│   └── js/
│       └── script.js         # Lógica do frontend e chamadas à API
├── templates/
│   └── index.html            # Página principal
├── .gitignore
├── app.py                    # Ponto de entrada e configuração das rotas Flask
└── requirements.txt          # Dependências Python
```

## Como Executar Localmente

### 1. Clonar o repositório

```bash
git clone <URL_DO_REPOSITORIO>
cd "Controle de gastos"
```

### 2. Criar e ativar o ambiente virtual

**Windows (PowerShell):**

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

**Linux / macOS:**

```bash
python3 -m venv .venv
source .venv/bin/activate
```

### 3. Instalar as dependências

```bash
pip install -r requirements.txt
```

### 4. Iniciar a aplicação

```bash
python app.py
```

A aplicação será iniciada na porta `5000` com HTTPS autoassinado (`ssl_context="adhoc"`):

- Acesse: `https://127.0.0.1:5000`

> **Nota:** Como o certificado SSL é gerado localmente em modo de desenvolvimento (`adhoc`), o navegador exibirá um aviso de segurança na primeira visita — basta confirmar para prosseguir.

## Endpoints da API

| Método | Rota | Descrição |
| :--- | :--- | :--- |
| `GET` | `/` | Renderiza a página principal (`templates/index.html`) |
| `GET` | `/api/transacoes` | Retorna a lista de todas as transações |
| `POST` | `/api/transacoes` | Registra uma nova transação |
| `DELETE` | `/api/transacoes/<id>` | Remove uma transação pelo `id` |
| `GET` | `/api/saldo` | Retorna totais de `receitas`, `despesas` e `saldo` |

### Exemplo de payload para `POST /api/transacoes`

```json
{
  "descricao": "Almoço",
  "valor": 35.50,
  "tipo": "despesa",
  "categoria": "Alimentação",
  "data": "2026-12-03"
}
```

- Campos obrigatórios: `descricao`, `valor` (maior que `0`) e `tipo` (`"receita"` ou `"despesa"`).
- `categoria` assume `"Outros"` por padrão caso não seja informada.
