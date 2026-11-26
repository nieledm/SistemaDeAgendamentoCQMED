// dashboard_calendario.js

// Variáveis locais de estado do calendário
let currentCalendar = null;
let agendamentoEmEdicao = null;

// Função auxiliar para pegar o ID localmente no módulo
const getUserId = () => localStorage.getItem('user_id');

export function inicializarCalendario(id) {
    const calendarEl = document.getElementById('calendar');
    if (currentCalendar) currentCalendar.destroy();

    currentCalendar = new FullCalendar.Calendar(calendarEl, {
        initialView: 'timeGridWeek',
        locale: 'pt-br',
        events: `/api/eventos/${id}?user_id=${getUserId()}`,
        selectable: true,
        select: function (info) {
            agendamentoEmEdicao = null; // Novo agendamento
            abrirModal(info.startStr.slice(0, 16), info.endStr.slice(0, 16));
        },
        eventClick: function (info) {
            // Edição de bloco existente
            agendamentoEmEdicao = info.event.id;
            const obs = info.event.extendedProps.observacao || "";
            abrirModal(
                info.event.startStr.slice(0, 16),
                info.event.endStr.slice(0, 16),
                true,
                info.event.id,
                obs
            );
        }
    });
    currentCalendar.render();
}

// export function abrirModal(inicio, fim, ehEdicao = false, scheduleId = null, observacaoExistente = "") {
//     document.getElementById('startTime').value = inicio;
//     document.getElementById('endTime').value = fim;
//     document.getElementById('modalForm').style.display = 'block';

//     // Lógica de botões
//     const btnExcluir = document.getElementById('btnExcluir');
//     const btnConfirmar = document.getElementById('btnConfirmar');
//     const inputEditId = document.getElementById('editScheduleId');

//     if (ehEdicao) {
//         if (inputEditId) inputEditId.value = scheduleId;
//         agendamentoEmEdicao = scheduleId;
//         if (btnExcluir) btnExcluir.style.display = 'block';
//         if (btnConfirmar) btnConfirmar.innerText = "Salvar Alterações";
//         document.querySelector('#modalForm h3').innerText = "Editar/Excluir Agendamento";
//     } else {
//         if (inputEditId) inputEditId.value = "";
//         agendamentoEmEdicao = null;
//         if (btnExcluir) btnExcluir.style.display = 'none';
//         if (btnConfirmar) btnConfirmar.innerText = "Confirmar Agendamento";
//         document.querySelector('#modalForm h3').innerText = "Novo Agendamento";
//     }

//     // Lógica de observação
//     const tituloEquipamento = document.getElementById('tituloEquipamento').innerText.toUpperCase();
//     const containerObs = document.getElementById('containerObservacao');

//     // Lógica condicional para renderizar checkboxes ou textarea
//     if (tituloEquipamento.includes("AKTA")) {
//         containerObs.innerHTML = `
//             <label>Colunas (Akta)</label>
//             <div style="display: flex; gap: 10px; margin-bottom: 10px;">
//                 <label><input type="checkbox" class="chk-akta" value="Coluna A"> Coluna A</label>
//                 <label><input type="checkbox" class="chk-akta" value="Coluna B"> Coluna B</label>
//                 <label><input type="checkbox" class="chk-akta" value="Outros"> Outros</label>
//             </div>
//             <input type="text" id="obsOutros" placeholder="Especifique a coluna..." style="display: none; width: 100%; padding: 8px; border: 1px solid #ccc; border-radius: 4px;">
//         `;

//         // Event listener para exibir o campo "Outros"
//         const chkOutros = containerObs.querySelector('input[value="Outros"]');
//         const inputOutros = document.getElementById('obsOutros');
//         chkOutros.addEventListener('change', (e) => {
//             inputOutros.style.display = e.target.checked ? 'block' : 'none';
//         });

//     } else {
//         containerObs.innerHTML = `
//             <label>Observação (Opcional)</label>
//             <textarea id="textoObservacao" rows="2" style="width: 100%; padding: 8px; border-radius: 4px; border: 1px solid #ccc;">${observacaoExistente}</textarea>
//         `;
//     }
// }

export async function abrirModal(inicio, fim, ehEdicao = false, scheduleId = null, observacaoExistente = "") {
    document.getElementById('startTime').value = inicio;
    document.getElementById('endTime').value = fim;
    document.getElementById('modalForm').style.display = 'block';

    const btnExcluir = document.getElementById('btnExcluir');
    const btnConfirmar = document.getElementById('btnConfirmar');
    const inputEditId = document.getElementById('editScheduleId');
    const eqId = document.getElementById('eqId').value;
    const containerObs = document.getElementById('containerObservacao');

    containerObs.innerHTML = '<span style="font-size: 0.8rem; color: gray;">Carregando opções...</span>';

    if (ehEdicao) {
        if (inputEditId) inputEditId.value = scheduleId;
        agendamentoEmEdicao = scheduleId;
        if (btnExcluir) btnExcluir.style.display = 'block';
        if (btnConfirmar) btnConfirmar.innerText = "Salvar Alterações";
        document.querySelector('#modalForm h3').innerText = "Editar/Excluir Agendamento";
    } else {
        if (inputEditId) inputEditId.value = "";
        agendamentoEmEdicao = null;
        if (btnExcluir) btnExcluir.style.display = 'none';
        if (btnConfirmar) btnConfirmar.innerText = "Confirmar Agendamento";
        document.querySelector('#modalForm h3').innerText = "Novo Agendamento";
    }

    // BUSCAR AS OPÇÕES DO EQUIPAMENTO (O "Cardápio")
    try {
        const res = await fetch(`/api/equipamentos/${eqId}/opcoes`);
        const opcoes = await res.json();

        if (opcoes.length > 0) {
            // Se tem opções no banco, renderiza Checkboxes
            let html = `<label>Opções do Equipamento</label><div style="display: flex; gap: 15px; flex-wrap: wrap; margin-bottom: 10px;">`;
            
            opcoes.forEach(op => {
                const checked = observacaoExistente.includes(op.name) ? 'checked' : '';
                html += `<label><input type="checkbox" class="chk-opcao" value="${op.name}" ${checked}> ${op.name}</label>`;
            });

            // Lógica para marcar o "Outros" se existir na string salva
            const hasOutros = observacaoExistente.includes('Outros:');
            let textoOutros = '';
            if (hasOutros) {
                // Tenta extrair o que foi escrito após o "Outros: "
                const regex = /Outros:\s*([^,]+)/;
                const match = observacaoExistente.match(regex);
                if (match) textoOutros = match[1].trim();
            }

            html += `<label><input type="checkbox" class="chk-opcao" value="Outros" ${hasOutros ? 'checked' : ''}> Outros</label></div>`;
            html += `<input type="text" id="obsOutros" placeholder="Especifique..." value="${textoOutros}" style="display: ${hasOutros ? 'block' : 'none'}; width: 100%; padding: 8px; border: 1px solid #ccc; border-radius: 4px;">`;
            
            containerObs.innerHTML = html;

            // Evento para mostrar/esconder o campo texto de "Outros"
            const chkOutros = containerObs.querySelector('input[value="Outros"]');
            const inputOutros = document.getElementById('obsOutros');
            chkOutros.addEventListener('change', (e) => {
                inputOutros.style.display = e.target.checked ? 'block' : 'none';
                if (!e.target.checked) inputOutros.value = ''; // Limpa se desmarcar
            });

        } else {
            // Se não tem opções, renderiza Área de Texto Livre
            containerObs.innerHTML = `
                <label>Observação (Opcional)</label>
                <textarea id="textoObservacao" rows="2" style="width: 100%; padding: 8px; border-radius: 4px; border: 1px solid #ccc;">${observacaoExistente}</textarea>
            `;
        }
    } catch (error) {
        console.error("Erro ao buscar opções:", error);
        containerObs.innerHTML = '';
    }
}

export function fecharModal() {
    const modal = document.getElementById('modalForm');
    if (modal) modal.style.display = 'none';
    
    const form = document.getElementById('agendamentoForm');
    if (form) form.reset();
    
    const editId = document.getElementById('editScheduleId');
    if (editId) editId.value = "";
}

export async function salvarAgendamento(e) {
    e.preventDefault(); // Impede a página de recarregar no submit

    const eqId = document.getElementById('eqId').value;
    const startTime = document.getElementById('startTime').value;
    const endTime = document.getElementById('endTime').value;
    const userId = getUserId();

    const ehEdicao = agendamentoEmEdicao !== null && agendamentoEmEdicao !== ""; 

    let url = '/api/agendar';
    let metodo = 'POST';
    let observacaoFinal = "";
    const checkboxes = document.querySelectorAll('.chk-opcao');
    
    if (checkboxes.length > 0) {
        // Se desenhou checkboxes
        const marcados = Array.from(checkboxes).filter(cb => cb.checked).map(cb => cb.value);
        if (marcados.includes("Outros")) {
            const index = marcados.indexOf("Outros");
            const textoOutros = document.getElementById('obsOutros').value;
            marcados[index] = `Outros: ${textoOutros}`;
        }
        observacaoFinal = marcados.join(", ");
    } else {
        // Se desenhou textarea
        const textarea = document.getElementById('textoObservacao');
        if (textarea) observacaoFinal = textarea.value;
    }

    let payload = {
        equipment_id: parseInt(eqId),
        user_id: parseInt(userId),
        start_time: startTime,
        end_time: endTime,
        observacao: observacaoFinal
    };

    if (ehEdicao) {
        url = `/api/agendamento/${agendamentoEmEdicao}?user_id=${userId}`;
        metodo = 'PUT';
        payload = {
            start_time: startTime,
            end_time: endTime,
            observacao: observacaoFinal
        };
    }

    try {
        const res = await fetch(url, {
            method: metodo,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (res.ok) {
            alert(ehEdicao ? "Agendamento atualizado com sucesso!" : "Agendamento realizado!");
            fecharModal();
            if (currentCalendar) currentCalendar.refetchEvents();
        } else {
            const erro = await res.json();
            alert(erro.detail || "Erro ao salvar agendamento.");
        }
    } catch (erro) {
        console.error("Erro na requisição:", erro);
        alert("Erro de conexão.");
    }
}

export async function excluirAgendamento() {
    if (!confirm("Deseja realmente excluir este agendamento?")) return;

    try {
        const res = await fetch(`/api/agendamento/${agendamentoEmEdicao}?user_id=${getUserId()}`, {
            method: 'DELETE'
        });

        if (res.ok) {
            fecharModal();
            if (currentCalendar) currentCalendar.refetchEvents();
        } else {
            const erro = await res.json();
            alert(erro.detail);
        }
    } catch (erro) {
        console.error("Erro ao excluir:", erro);
    }
}