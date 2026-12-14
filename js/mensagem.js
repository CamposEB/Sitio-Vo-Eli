// Mensagem pronta para o WhatsApp (o fechamento é sempre com o dono).

export function montarMensagem({ entrada, saida, pessoas, modalidade, modalidadeNome, pets, obs, valor }) {
  const fmt = (d) => (d ? d.split('-').reverse().join('/') : '—');
  const linhas = [
    'Olá! Estive visitando o site do Sítio Vô Eli & Vovó Niltinha e gostaria de solicitar um orçamento.',
    '',
    `Entrada: ${fmt(entrada)}`,
    `Saída: ${fmt(saida)}`,
    `Quantidade de pessoas: ${pessoas}`,
    `Modalidade: ${modalidadeNome || modalidade || 'Final de semana'}`,
    `Animais de estimação: ${pets ? 'Sim' : 'Não'}`,
    ...(valor ? [`Valor estimado no site: ${valor}`] : []),
    ...(obs ? [`Observações: ${obs}`] : []),
    '',
    'Gostaria de receber mais informações sobre valores e condições de pagamento.'
  ];
  return linhas.join('\n');
}

export function urlWhatsApp(numero, texto) {
  const limpo = String(numero || '').replace(/\D/g, '');
  return 'https://wa.me/' + limpo + (texto ? '?text=' + encodeURIComponent(texto) : '');
}
