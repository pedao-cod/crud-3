// ──────────────────────────────────────────
// Utilitários de UI
// ──────────────────────────────────────────

/** Exibe uma mensagem de sucesso ou erro para o usuário */
function exibirMensagem(texto, tipo = 'sucesso') {
  const el = document.getElementById('mensagem');
  el.textContent = texto;
  el.className = `mensagem ${tipo}`;
  el.classList.remove('oculto');

  // Esconde automaticamente após 4 segundos
  clearTimeout(el._timer);
  el._timer = setTimeout(() => el.classList.add('oculto'), 4000);
}

/** Limpa todos os erros de campo e estados inválidos */
function limparErros() {
  ['nome', 'telefone'].forEach((campo) => {
    document.getElementById(campo).classList.remove('invalido');
    document.getElementById(`erro-${campo}`).textContent = '';
  });
}

/** Exibe erro em um campo específico */
function marcarErroCampo(campo, mensagem) {
  document.getElementById(campo).classList.add('invalido');
  document.getElementById(`erro-${campo}`).textContent = mensagem;
}

// ──────────────────────────────────────────
// Validação no frontend (antes de enviar)
// ──────────────────────────────────────────
function validarFormulario(nome, telefone) {
  let valido = true;
  limparErros();

  if (!nome || nome.trim().length < 2) {
    marcarErroCampo('nome', 'Nome deve ter pelo menos 2 caracteres.');
    valido = false;
  }

  if (!telefone || telefone.trim().length < 8) {
    marcarErroCampo('telefone', 'Telefone deve ter pelo menos 8 dígitos.');
    valido = false;
  }

  return valido;
}

// ──────────────────────────────────────────
// Carregar contatos (READ)
// ──────────────────────────────────────────
async function carregarContatos() {
  const corpo = document.getElementById('corpo-tabela');

  try {
    const res = await fetch('/api/contatos');

    // Verifica se a resposta HTTP foi OK (200-299)
    if (!res.ok) {
      const dados = await res.json();
      throw new Error(dados.erro || `Erro HTTP ${res.status}`);
    }

    const contatos = await res.json();

    if (contatos.length === 0) {
      corpo.innerHTML = '<tr><td colspan="4" class="vazio">Nenhum contato cadastrado.</td></tr>';
      return;
    }

    corpo.innerHTML = contatos.map((c) => `
      <tr>
        <td>${c.id}</td>
        <td>${escaparHTML(c.nome)}</td>
        <td>${escaparHTML(c.telefone)}</td>
        <td>
          <button class="btn-editar" onclick="prepararEdicao(${c.id}, '${escaparAttr(c.nome)}', '${escaparAttr(c.telefone)}')">Editar</button>
          <button class="btn-excluir" onclick="excluir(${c.id})">Excluir</button>
        </td>
      </tr>
    `).join('');

  } catch (err) {
    corpo.innerHTML = `<tr><td colspan="4" class="vazio" style="color:#e53e3e;">Erro ao carregar: ${err.message}</td></tr>`;
    console.error('Erro ao carregar contatos:', err);
  }
}

// ──────────────────────────────────────────
// Salvar (CREATE ou UPDATE)
// ──────────────────────────────────────────
async function salvar() {
  const nome     = document.getElementById('nome').value;
  const telefone = document.getElementById('telefone').value;
  const idEdicao = document.getElementById('editando-id').value;

  // Valida antes de enviar
  if (!validarFormulario(nome, telefone)) return;

  const btn = document.getElementById('btn-salvar');
  btn.disabled = true;
  btn.textContent = 'Salvando...';

  try {
    const metodo = idEdicao ? 'PUT' : 'POST';
    const url    = idEdicao ? `/api/contatos/${idEdicao}` : '/api/contatos';

    const res = await fetch(url, {
      method: metodo,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nome, telefone })
    });

    const dados = await res.json();

    if (!res.ok) {
      // Erro vindo do backend (400, 404, 500...)
      throw new Error(dados.erro || `Erro ${res.status}`);
    }

    exibirMensagem(dados.mensagem, 'sucesso');
    limparFormulario();
    carregarContatos();

  } catch (err) {
    // Pode ser erro de rede (servidor fora) ou erro do backend
    if (err.message === 'Failed to fetch') {
      exibirMensagem('Não foi possível conectar ao servidor. Verifique se ele está rodando.', 'erro');
    } else {
      exibirMensagem(err.message, 'erro');
    }
    console.error('Erro ao salvar:', err);

  } finally {
    // Sempre reabilita o botão, mesmo se der erro
    btn.disabled = false;
    btn.textContent = document.getElementById('editando-id').value ? 'Salvar edição' : 'Cadastrar';
  }
}

// ──────────────────────────────────────────
// Preparar edição (preenche o formulário)
// ──────────────────────────────────────────
function prepararEdicao(id, nome, telefone) {
  document.getElementById('editando-id').value  = id;
  document.getElementById('nome').value         = nome;
  document.getElementById('telefone').value     = telefone;
  document.getElementById('btn-salvar').textContent = 'Salvar edição';
  document.getElementById('btn-cancelar').classList.remove('oculto');
  document.getElementById('nome').focus();
  limparErros();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/** Cancela a edição e volta ao estado de cadastro */
function cancelarEdicao() {
  limparFormulario();
  exibirMensagem('Edição cancelada.', 'sucesso');
}

/** Limpa o formulário e redefine o estado */
function limparFormulario() {
  document.getElementById('nome').value          = '';
  document.getElementById('telefone').value      = '';
  document.getElementById('editando-id').value   = '';
  document.getElementById('btn-salvar').textContent = 'Cadastrar';
  document.getElementById('btn-cancelar').classList.add('oculto');
  limparErros();
}

// ──────────────────────────────────────────
// Excluir (DELETE)
// ──────────────────────────────────────────
async function excluir(id) {
  const confirmado = confirm('Tem certeza que deseja excluir este contato?');
  if (!confirmado) return;

  try {
    const res = await fetch(`/api/contatos/${id}`, { method: 'DELETE' });
    const dados = await res.json();

    if (!res.ok) {
      throw new Error(dados.erro || `Erro ${res.status}`);
    }

    exibirMensagem(dados.mensagem, 'sucesso');
    carregarContatos();

  } catch (err) {
    if (err.message === 'Failed to fetch') {
      exibirMensagem('Não foi possível conectar ao servidor.', 'erro');
    } else {
      exibirMensagem(err.message, 'erro');
    }
    console.error('Erro ao excluir:', err);
  }
}

// ──────────────────────────────────────────
// Segurança: evita XSS ao inserir texto no HTML
// ──────────────────────────────────────────
function escaparHTML(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escaparAttr(str) {
  return String(str).replace(/'/g, "\\'");
}

// ──────────────────────────────────────────
// Inicialização
// ──────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  carregarContatos();

  // Permite enviar com Enter nos campos
  ['nome', 'telefone'].forEach((id) => {
    document.getElementById(id).addEventListener('keydown', (e) => {
      if (e.key === 'Enter') salvar();
    });
  });
});
