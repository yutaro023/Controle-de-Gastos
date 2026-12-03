from flask import jsonify, render_template, request
from datetime import datetime
from database import database

def home():
    global hoje 
    hoje = datetime.now().strftime("%Y-%m-%d")   
    return render_template("index.html", hoje=hoje)
    
def criar_transacao():
    dados = request.get_json()
    if not dados:
        return jsonify({"erro": "Payload JSON inválido"}), 400
    descricao = dados.get("descricao")
    valor = float(dados.get("valor", 0))
    tipo = dados.get("tipo")
    categoria = dados.get("categoria", "Outros")
    data = dados.get("data") or hoje
    if not descricao or valor <= 0 or tipo not in ("receita", "despesa"):
        return jsonify({"erro": "Dados inválidos"}), 400
    id = database.inserir_transacao(descricao, valor, tipo, categoria, data)
    return jsonify({"id": id, "mensagem": "Transação Registrada"}), 201

