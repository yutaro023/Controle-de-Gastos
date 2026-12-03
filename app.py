from flask import Flask, jsonify, render_template
from routes import routes_server
from database import database
app = Flask(__name__, static_folder="static", template_folder="templates")
app.add_url_rule("/", "home", routes_server.home, methods=["GET"])

app.add_url_rule("/api/transacoes", endpoint="listar_transacoes", view_func=database.listar_transacao, methods=["GET"])
app.add_url_rule("/api/transacoes", "criar_transacao", routes_server.criar_transacao, methods = ["POST"])
app.add_url_rule("/api/transacoes/<int:id>", endpoint="deletar_transacoes", view_func=database.deletar_transacao, methods = ["DELETE"])
app.add_url_rule("/api/saldo", endpoint="obter_saldo", view_func=database.get_saldo, methods = ["GET"])

if(__name__ == "__main__"):
    database.init_db()
    app.run(debug=True, port=5000, host="0.0.0.0", ssl_context="adhoc")