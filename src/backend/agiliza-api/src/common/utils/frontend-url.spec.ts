import { urlFrontend } from './frontend-url.js';

describe('urlFrontend', () => {
  const ambienteOriginal = process.env.NODE_ENV;
  afterEach(() => {
    process.env.NODE_ENV = ambienteOriginal;
  });

  it('usa a FRONTEND_URL configurada', () => {
    expect(urlFrontend({ get: () => 'https://agiliza.app' } as never)).toBe('https://agiliza.app');
  });

  it('cai para o localhost fora de produção', () => {
    process.env.NODE_ENV = 'development';
    expect(urlFrontend({ get: () => undefined } as never)).toBe('http://localhost:5173');
    expect(urlFrontend(undefined)).toBe('http://localhost:5173');
  });

  it('exige a FRONTEND_URL em produção', () => {
    process.env.NODE_ENV = 'production';
    expect(() => urlFrontend({ get: () => undefined } as never)).toThrow(/FRONTEND_URL/);
  });
});
