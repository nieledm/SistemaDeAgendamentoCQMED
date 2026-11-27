export async function verificarEExibirAviso(contexto) {
    // 1. Trava de segurança: se já existe um modal na tela, não cria outro por cima
    if (document.getElementById('modalAvisoSistema')) return;

    try {
        const res = await fetch('/api/aviso-ativo', { cache: 'no-store' });
        const aviso = await res.json();

        if (!aviso.is_active) return;
        if (contexto === 'login' && !aviso.show_on_login) return;
        if (contexto === 'dashboard' && !aviso.show_on_dashboard) return;

        const chaveVisto = `aviso_visto_${contexto}_${aviso.message.length}`;
        if (sessionStorage.getItem(chaveVisto)) return;

        // Verifica novamente após o await do fetch (caso duas chamadas tenham rodado juntas)
        if (document.getElementById('modalAvisoSistema')) return;

        const modalDiv = document.createElement('div');
        modalDiv.id = 'modalAvisoSistema';
        modalDiv.style.cssText = 'position: fixed; z-index: 9999; left: 0; top: 0; width: 100%; height: 100%; background: rgba(0, 0, 0, 0.7); display: flex; align-items: center; justify-content: center;';

        modalDiv.innerHTML = `
            <div style="background: white; padding: 30px; width: 90%; max-width: 480px; border-radius: 8px; border-top: 6px solid #e67e22; box-shadow: 0 4px 15px rgba(0,0,0,0.3); text-align: center;">
                <h2 style="color: #d35400; margin-top: 0;">⚠️ ${aviso.title}</h2>
                <p style="color: #333; font-size: 1rem; line-height: 1.6; white-space: pre-line; margin: 20px 0;">
                    ${aviso.message}
                </p>
                <button type="button" id="btnFecharAvisoSistema" style="background: var(--cqmed-teal-main, #008080); color: white; border: none; padding: 10px 25px; border-radius: 5px; font-weight: bold; cursor: pointer; font-size: 0.95rem;">
                    OK
                </button>
            </div>
        `;

        document.body.appendChild(modalDiv);

        // Busca o botão EXCLUSIVAMENTE dentro do modalDiv recém-criado
        const btnFechar = modalDiv.querySelector('#btnFecharAvisoSistema');
        btnFechar.addEventListener('click', () => {
            modalDiv.remove();
            sessionStorage.setItem(chaveVisto, 'true');
        });

    } catch (error) {
        console.error("Erro ao verificar avisos:", error);
    }
}