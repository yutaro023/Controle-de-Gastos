from flask import jsonify
import sqlite3

DB_NAME = "financas.db"

def get_db_connection():
    conn = sqlite3.connect(DB_NAME)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS transacoes(
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            descricao TEXT NOT NULL,
            valor REAL NOT NULL,
            tipo TEXT NOT NULL, -- 'receita' ou  'despesa'
            categoria TEXT NOT NULL,
            data TEXT NOT NULL
        )
    """)
    conn.commit()
    conn.close()

def listar_transacao():
    with get_db_connection() as conn:
        rows = conn.execute("SELECT * FROM transacoes ORDER BY data DESC, id DESC").fetchall()
    return jsonify([dict(row) for row in rows])

def inserir_transacao(descricao, valor, tipo, categoria, data):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("""
        INSERT INTO transacoes(descricao, valor, tipo, categoria, data)
        VALUES (?, ?, ?, ?, ?) 
    """, (descricao, valor, tipo, categoria, data))
    novo_id = cursor.lastrowid
    conn.commit()
    conn.close()
    return novo_id

def deletar_transacao(id):
    conn = get_db_connection()
    cursor  = conn.cursor()
    cursor.execute("""
        DELETE FROM transacoes WHERE id = ?
    """, (id,))
    conn.commit()
    conn.close()
    return jsonify({"mensagem": "transação removida"}), 200

def get_saldo():
    conn = get_db_connection()
    cursor = conn.cursor()
    rows = cursor.execute("SELECT tipo, valor FROM transacoes").fetchall()
    receitas = sum(r["valor"] for r in rows if r["tipo"] == "receita")
    despesas = sum(r["valor"] for r in rows if r["tipo"] == "despesa")
    conn.commit()
    conn.close()
    return jsonify({
        "receitas": receitas,
        "despesas": despesas,
        "saldo": receitas - despesas
    })  
