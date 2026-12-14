// Feriados nacionais gerados no cliente, sem API (fixos + móveis via Páscoa).

export function easter(year) { // algoritmo de Meeus/Jones/Butcher
  const a = year % 19, b = Math.floor(year / 100), c = year % 100, d = Math.floor(b / 4), e = b % 4,
    f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30,
    i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451),
    month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

const add = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x };
const isoLocal = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export function feriados(year) {
  const p = easter(year);
  const fixos = [[1, 1, 'Confraternização Universal'], [4, 21, 'Tiradentes'], [5, 1, 'Dia do Trabalho'],
    [9, 7, 'Independência'], [10, 12, 'N. Sra. Aparecida'], [11, 2, 'Finados'], [11, 15, 'Proclamação da República'],
    [11, 20, 'Consciência Negra'], [12, 25, 'Natal']];
  const map = new Map(fixos.map(([m, d, n]) => [`${year}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`, n]));
  [[-48, 'Carnaval'], [-47, 'Carnaval'], [-2, 'Sexta-feira Santa'], [60, 'Corpus Christi']].forEach(([o, n]) => {
    map.set(isoLocal(add(p, o)), n);
  });
  return map;
}
