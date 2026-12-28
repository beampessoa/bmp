/* Entrega um arquivo para a pessoa. No site publicado é um download comum do
   navegador. Dentro do claude.ai o arquivo sai pelo aplicativo. */
{
  const noClaude = self.claude?.use ? self.claude.use('downloads') : null;
  const RUIM = {
    declined: 'Tudo bem, nada foi baixado.',
    rate_limited: 'Já tem um pedido aberto. Espere um instante e tente de novo.',
    host_unavailable: 'Este aplicativo não salva arquivos. Abra a página no navegador.',
  };
  self.salvarArquivo = async (nome, dados, tipo) => {
    const blob = dados instanceof Blob ? dados : new Blob([dados], { type: tipo });
    if (noClaude) {
      const d = await noClaude;
      if (!d) throw new Error('Abra esta página no navegador, na sua conta do Claude, para baixar.');
      try { await d.save({ filename: nome, data: blob }); }
      catch (e) { throw new Error(RUIM[e?.code] || 'Não deu para baixar aqui. Tente abrir a página no navegador.'); }
      return;
    }
    // O Safari ignora click() em link que não está no documento.
    const url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = nome; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 120000);
  };
}
