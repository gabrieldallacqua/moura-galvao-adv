const fs = require('fs');
const path = require('path');
const express = require('express');

const app = express();
const PORT = process.env.PORT || 3000;

const configPath = path.join(__dirname, 'config', 'escritorio.json');
const escritorioConfig = JSON.parse(fs.readFileSync(configPath, 'utf8'));
const leadsDir = path.join(__dirname, 'data');
const leadsFile = path.join(leadsDir, 'leads.json');

if (!fs.existsSync(leadsDir)) {
  fs.mkdirSync(leadsDir, { recursive: true });
}
if (!fs.existsSync(leadsFile)) {
  fs.writeFileSync(leadsFile, '[]', 'utf8');
}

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
    const { nome, telefone, assunto, mensagem } = req.body;

    if (!nome || typeof nome !== 'string' || nome.trim().length < 3) {
      return res.status(400).json({
        ok: false,
        erro: 'Informe seu nome completo.'
      });
    }

    const digitos = telefone ? telefone.replace(/\D/g, '') : '';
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
      telefone: telefone.trim(),
      assunto: assunto.trim(),
      mensagem: mensagem ? mensagem.trim() : '',
      criadoEm: new Date().toISOString()
    };

    const listaAtual = JSON.parse(fs.readFileSync(leadsFile, 'utf8'));
    listaAtual.push(registro);
    fs.writeFileSync(leadsFile, JSON.stringify(listaAtual, null, 2), 'utf8');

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
      mensagem: 'Registro salvo. Abrindo conversa no WhatsApp do escritório.',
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

app.listen(PORT, () => {
  console.log(`Servidor ativo em http://localhost:${PORT}`);
});
