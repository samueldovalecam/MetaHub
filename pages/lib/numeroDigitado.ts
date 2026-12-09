// Números digitados com ponto de milhar enquanto a pessoa digita ("50.000"),
// para não confundir 7000 com 70000. O valor guardado continua simples
// ("50000", "12.5", "-800"), do jeito que Number() entende.

// Texto da tela -> valor guardado.
export const lerDigitado = (texto: string): string => {
  const negativo = texto.trim().startsWith('-');
  const limpo = texto.replace(/[^\d,]/g, '');
  const [inteiro, ...resto] = limpo.split(',');
  const intSemZeros = inteiro.replace(/^0+(?=\d)/, '');
  const decimal = resto.join('').slice(0, 2);
  const temVirgula = limpo.includes(',');
  if (!intSemZeros && !temVirgula) return negativo ? '-' : '';
  return `${negativo ? '-' : ''}${intSemZeros || '0'}${temVirgula ? '.' + decimal : ''}`;
};

// Valor guardado -> texto da tela.
export const mostrarDigitado = (valor: string): string => {
  if (valor === '' || valor === '-') return valor;
  const negativo = valor.startsWith('-');
  const [inteiro, decimal] = valor.replace('-', '').split('.');
  const comPontos = inteiro.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${negativo ? '-' : ''}${comPontos}${decimal !== undefined ? ',' + decimal : ''}`;
};
