// Funções para gerenciar o aviso:
export async function carregarConfiguracaoAviso() {
    try {
        const res = await fetch('/api/aviso-ativo');
        const dados = await res.json();
        
        document.getElementById('avisoAtivo').checked = dados.is_active || false;
        document.getElementById('avisoTitulo').value = dados.title || '';
        document.getElementById('avisoMensagem').value = dados.message || '';
        document.getElementById('avisoExibirLogin').checked = dados.show_on_login ?? true;
        document.getElementById('avisoExibirDashboard').checked = dados.show_on_dashboard ?? true;
    } catch (err) {
        console.error("Erro ao carregar configurações de aviso:", err);
    }
}

export async function salvarConfiguracaoAviso() {
    const payload = {
        is_active: document.getElementById('avisoAtivo').checked,
        title: document.getElementById('avisoTitulo').value.trim() || "Aviso Importante",
        message: document.getElementById('avisoMensagem').value.trim(),
        show_on_login: document.getElementById('avisoExibirLogin').checked,
        show_on_dashboard: document.getElementById('avisoExibirDashboard').checked
    };

    if (payload.is_active && !payload.message) {
        return alert("Escreva uma mensagem antes de ativar o aviso!");
    }

    const res = await fetch('/api/admin/aviso', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });

    if (res.ok) {
        alert("Aviso salvo com sucesso!");
    } else {
        alert("Erro ao salvar o aviso.");
    }
}