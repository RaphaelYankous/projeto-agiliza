import { estaAberto } from './regras-horario.js';

const funcionamento = {
  horarioAbertura: '09:00:00',
  horarioFechamento: '19:00:00',
  diasFuncionamento: ['segunda', 'terca', 'quarta', 'quinta', 'sexta'],
};

// 21/10/2030 é uma segunda-feira; 26/10/2030, um sábado.
describe('estaAberto', () => {
  it('está aberto num dia de funcionamento dentro do horário', () => {
    expect(estaAberto(funcionamento, new Date(2030, 9, 21, 10, 30))).toBe(true);
  });

  it('fecha no horário de fechamento (limite exclusivo) e antes de abrir', () => {
    expect(estaAberto(funcionamento, new Date(2030, 9, 21, 19, 0))).toBe(false);
    expect(estaAberto(funcionamento, new Date(2030, 9, 21, 8, 59))).toBe(false);
  });

  it('fica fechado nos dias fora do funcionamento', () => {
    expect(estaAberto(funcionamento, new Date(2030, 9, 26, 10, 0))).toBe(false);
  });

  it('sem dias informados, considera todos os dias', () => {
    expect(estaAberto({ ...funcionamento, diasFuncionamento: [] }, new Date(2030, 9, 26, 10, 0))).toBe(true);
  });
});
