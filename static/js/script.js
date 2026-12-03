function formatarMoeda(valor) {
    const numero = Number(valor) || 0;
    return `R$ ${numero.toFixed(2)}`;
}

function criarCelula(texto, className = "") {
    const td = document.createElement("td");
    if (className) td.className = className;
    td.textContent = texto;
    return td;
}

async function atualizarTela() {
    try {
        const [resTransacoes, resSaldo] = await Promise.all([
            fetch("/api/transacoes"),
            fetch("/api/saldo")
        ]);

        if (!resTransacoes.ok || !resSaldo.ok) {
            throw new Error("Erro ao carregar dados do servidor.");
        }

        const [transacoes, saldoData] = await Promise.all([
            resTransacoes.json(),
            resSaldo.json()
        ]);

        document.getElementById("card-receitas").textContent = formatarMoeda(saldoData.receitas);
        document.getElementById("card-despesas").textContent = formatarMoeda(saldoData.despesas);

        const saldo = Number(saldoData.saldo) || 0;
        const elSaldo = document.getElementById("card-saldo");
        elSaldo.textContent = formatarMoeda(saldo);
        elSaldo.className = saldo >= 0 ? "text-blue" : "text-red";

        const tbody = document.getElementById("tabela-corpo") || document.querySelector(".tabela-corpo");
        if (!tbody) return;

        tbody.replaceChildren();

        if (!Array.isArray(transacoes) || transacoes.length === 0) {
            const tr = document.createElement("tr");
            const td = criarCelula("Nenhuma transação registrada.", "text-center text-muted");
            td.colSpan = 5;
            tr.appendChild(td);
            tbody.appendChild(tr);
            return;
        }

        const fragment = document.createDocumentFragment();

        transacoes.forEach(t => {
            const isReceita = t.tipo === "receita";
            const sinal = isReceita ? "+" : "-";
            const cor = isReceita ? "text-green" : "text-red";

            const tr = document.createElement("tr");
            tr.appendChild(criarCelula(t.data ?? ""));
            tr.appendChild(criarCelula(t.descricao ?? ""));

            const tdCategoria = document.createElement("td");
            const badge = document.createElement("span");
            badge.className = "badge";
            badge.textContent = t.categoria ?? "";
            tdCategoria.appendChild(badge);
            tr.appendChild(tdCategoria);

            tr.appendChild(criarCelula(`${sinal} ${formatarMoeda(t.valor)}`, `fw-bold ${cor}`));

            const tdAcoes = document.createElement("td");
            tdAcoes.className = "text-right";
            const btnDelete = document.createElement("button");
            btnDelete.type = "button";
            btnDelete.className = "btn-delete";
            btnDelete.textContent = "Excluir";
            btnDelete.addEventListener("click", () => deletar(t.id));
            tdAcoes.appendChild(btnDelete);
            tr.appendChild(tdAcoes);

            fragment.appendChild(tr);
        });

        tbody.appendChild(fragment);
    } catch (erro) {
        console.error("Erro ao atualizar a tela:", erro);
        const tbody = document.getElementById("tabela-corpo") || document.querySelector(".tabela-corpo");
        if (tbody) {
            tbody.replaceChildren();
            const tr = document.createElement("tr");
            const td = criarCelula("Não foi possível carregar as transações.", "text-center text-muted");
            td.colSpan = 5;
            tr.appendChild(td);
            tbody.appendChild(tr);
        }
    }
}

async function enviarTransacao(e) {
    e.preventDefault();

    const descricaoInput = document.getElementById("descricao");
    const valorInput = document.getElementById("valor");
    const descricao = descricaoInput.value.trim();
    const valor = parseFloat(valorInput.value);

    if (!descricao || Number.isNaN(valor) || valor <= 0) {
        alert("Preencha uma descrição e um valor maior que zero.");
        return;
    }

    const payload = {
        descricao,
        valor,
        tipo: document.getElementById("tipo").value,
        categoria: document.getElementById("categoria").value,
        data: document.getElementById("data").value
    };

    try {
        const resposta = await fetch("/api/transacoes", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });

        if (!resposta.ok) {
            const dadosErro = await resposta.json().catch(() => ({}));
            throw new Error(dadosErro.erro || "Erro ao registrar transação.");
        }

        descricaoInput.value = "";
        valorInput.value = "";
        await atualizarTela();
    } catch (erro) {
        console.error("Erro ao enviar formulário:", erro);
        alert(erro.message);
    }
}

async function deletar(id) {
    if (!confirm("Excluir este lançamento?")) return;

    try {
        const resposta = await fetch(`/api/transacoes/${id}`, { method: "DELETE" });
        if (!resposta.ok) {
            throw new Error("Erro ao excluir lançamento.");
        }
        await atualizarTela();
    } catch (erro) {
        console.error("Erro ao excluir:", erro);
        alert(erro.message);
    }
}

document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("form-transacao");
    if (form) {
        form.addEventListener("submit", enviarTransacao);
    }
    atualizarTela();
});