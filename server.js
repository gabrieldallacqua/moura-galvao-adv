const path = require('path');
const express = require('express');
const escritorioConfig = require('./config/escritorio.json');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/config', (req, res) => {
  res.json({
    nome: escritorioConfig.nome,
    cidade: escritorioConfig.cidade,
    endereco: escritorioConfig.endereco,
    horario: escritorioConfig.horario,
    telefoneExibicao: escritorioConfig.telefoneExibicao,
    tema: escritorioConfig.tema
  });
});

app.post('/api/contato', (req, res) => {
  try {
    const { nome, telefone, assunto, mensagem } = req.body || {};

    if (!nome || typeof nome !== 'string' || nome.trim().length < 3) {
      return res.status(400).json({
        ok: false,
        erro: 'Informe seu nome completo.'
      });
    }

    const digitos = telefone ? String(telefone).replace(/\D/g, '') : '';
    if (digitos.length < 10) {
      return res.status(400).json({
        ok: false,
        erro: 'Informe um telefone ou WhatsApp com DDD.'
      });
    }

    if (!assunto || typeof assunto !== 'string' || assunto.trim().length < 2) {
      return res.status(400).json({
        ok: false,
        erro: 'Selecione o assunto da consulta.'
      });
    }

    const registro = {
      id: `MG-${Date.now()}`,
      nome: nome.trim(),
      telefone: String(telefone).trim(),
      assunto: assunto.trim(),
      mensagem: mensagem ? String(mensagem).trim() : '',
      criadoEm: new Date().toISOString()
    };

    const linhas = [
      `Olá, equipe ${escritorioConfig.nome}.`,
      `Nome: ${registro.nome}`,
      `Telefone: ${registro.telefone}`,
      `Assunto: ${registro.assunto}`
    ];
    if (registro.mensagem) {
      linhas.push(`Resumo: ${registro.mensagem}`);
    }

    const whatsappUrl = `https://wa.me/${escritorioConfig.whatsapp}?text=${encodeURIComponent(linhas.join('\n'))}`;

    return res.status(200).json({
      ok: true,
      id: registro.id,
      mensagem: 'Solicitação pronta. Abrindo conversa no WhatsApp do escritório.',
      whatsappUrl
    });
  } catch (err) {
    console.error('Erro em POST /api/contato:', err);
    return res.status(500).json({
      ok: false,
      erro: 'Falha ao processar a solicitação.'
    });
  }
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Servidor ativo em http://localhost:${PORT}`);
  });
}

module.exports = app;