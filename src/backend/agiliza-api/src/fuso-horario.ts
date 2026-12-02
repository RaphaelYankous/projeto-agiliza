// Importado antes de tudo em main.ts. As regras de agenda (horário de
// funcionamento, disponibilidade, "hoje") usam o horário local do processo;
// fixar o fuso evita que um servidor em UTC desloque tudo em 3 horas.
process.env.TZ ??= 'America/Sao_Paulo';
