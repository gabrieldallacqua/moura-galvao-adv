document.addEventListener('DOMContentLoaded', () => {
  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }

  // Aplica variáveis de tema configuradas em config/escritorio.json caso disponível
  fetch('/api/config')
    .then((res) => (res.ok ? res.json() : null))
    .then((cfg) => {
      if (!cfg || !cfg.tema) return;
      const root = document.documentElement;
      if (cfg.tema.fundo) root.style.setProperty('--bg', cfg.tema.fundo);
      if (cfg.tema.superficie) root.style.setProperty('--surface', cfg.tema.superficie);
      if (cfg.tema.texto) root.style.setProperty('--text', cfg.tema.texto);
      if (cfg.tema.textoSuave) root.style.setProperty('--text-muted', cfg.tema.textoSuave);
      if (cfg.tema.destaque) root.style.setProperty('--accent', cfg.tema.destaque);
      if (cfg.tema.destaqueHover) root.style.setProperty('--accent-hover', cfg.tema.destaqueHover);
      if (cfg.tema.borda) root.style.setProperty('--border', cfg.tema.borda);
    })
    .catch(() => {});

  const botaoMenu = document.getElementById('botao-menu');
  const navegacao = document.getElementById('navegacao');
  if (botaoMenu && navegacao) {
    botaoMenu.addEventListener('click', () => {
      const aberta = navegacao.classList.toggle('aberta');
      botaoMenu.setAttribute('aria-expanded', String(aberta));
    });

    navegacao.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navegacao.classList.remove('aberta');
        botaoMenu.setAttribute('aria-expanded', 'false');
      });
    });
  }

  document.querySelectorAll('.faq-pergunta').forEach((botao) => {
    botao.addEventListener('click', () => {
      const item = botao.closest('.faq-item');
      if (!item) return;
      const vaiAbrir = !item.classList.contains('aberto');
      item.classList.toggle('aberto', vaiAbrir);
      botao.setAttribute('aria-expanded', String(vaiAbrir));
    });
  });

  const campoTelefone = document.getElementById('telefone');
  if (campoTelefone) {
    campoTelefone.addEventListener('input', (evento) => {
      const nums = evento.target.value.replace(/\D/g, '').slice(0, 11);
      if (nums.length > 6) {
        evento.target.value = `(${nums.slice(0, 2)}) ${nums.slice(2, 7)}-${nums.slice(7)}`;
      } else if (nums.length > 2) {
        evento.target.value = `(${nums.slice(0, 2)}) ${nums.slice(2)}`;
      } else if (nums.length > 0) {
        evento.target.value = `(${nums}`;
      }
    });
  }

  const form = document.getElementById('form-contato');
  const aviso = document.getElementById('aviso-form');
  const botaoEnviar = document.getElementById('botao-enviar');

  function exibirAviso(texto, tipo) {
    if (!aviso) return;
    aviso.hidden = false;
    aviso.textContent = texto;
    aviso.className = `aviso-form ${tipo}`;
  }

  if (form) {
    form.addEventListener('submit', async (evento) => {
      evento.preventDefault();
      if (aviso) {
        aviso.hidden = true;
        aviso.textContent = '';
      }

      const nome = document.getElementById('nome')?.value.trim() || '';
      const telefone = document.getElementById('telefone')?.value.trim() || '';
      const assunto = document.getElementById('assunto')?.value || '';
      const mensagem = document.getElementById('mensagem')?.value.trim() || '';

      if (nome.length < 3) {
        exibirAviso('Informe seu nome completo.', 'erro');
        return;
      }

      if (telefone.replace(/\D/g, '').length < 10) {
        exibirAviso('Informe um telefone ou WhatsApp com DDD.', 'erro');
        return;
      }

      if (!assunto) {
        exibirAviso('Selecione o assunto da consulta.', 'erro');
        return;
      }

      if (botaoEnviar) botaoEnviar.disabled = true;

      try {
        const resposta = await fetch('/api/contato', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ nome, telefone, assunto, mensagem })
        });
        const dados = await resposta.json();

        if (!resposta.ok || !dados.ok) {
          exibirAviso(dados.erro || 'Não foi possível enviar.', 'erro');
          return;
        }

        exibirAviso(dados.mensagem, 'sucesso');
        form.reset();
        if (dados.whatsappUrl) {
          window.open(dados.whatsappUrl, '_blank', 'noopener,noreferrer');
        }
      } catch (erro) {
        exibirAviso('Erro ao conectar com o servidor.', 'erro');
      } finally {
        if (botaoEnviar) botaoEnviar.disabled = false;
      }
    });
  }
});
