/**
 * Arquivo .env carregado pela API e pela CLI de migrations. Em Docker ou em
 * produção as variáveis costumam vir do ambiente; o arquivo, se não existir,
 * é simplesmente ignorado.
 */
export const ARQUIVO_ENV = process.env.ENV_FILE ?? 'src/config/development.env';
