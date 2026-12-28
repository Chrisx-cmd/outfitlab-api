import { validateEnv } from './env.validation';

const validEnv = {
  NODE_ENV: 'development',
  PORT: '3000',
  DB_HOST: 'localhost',
  DB_PORT: '5432',
  DB_USER: 'outfitlab',
  DB_PASSWORD: 'outfitlab',
  DB_NAME: 'outfitlab',
  DB_TEST_NAME: 'outfitlab_test',
};

describe('validateEnv', () => {
  it('convierte los puertos a número', () => {
    const result = validateEnv(validEnv);

    expect(result.PORT).toBe(3000);
    expect(result.DB_PORT).toBe(5432);
  });

  it('indica qué variable falta', () => {
    const incompleteEnv: Record<string, unknown> = { ...validEnv };
    delete incompleteEnv.DB_NAME;

    expect(() => validateEnv(incompleteEnv)).toThrow('DB_NAME');
  });

  it('rechaza un puerto que no es numérico', () => {
    expect(() => validateEnv({ ...validEnv, PORT: 'abc' })).toThrow('PORT');
  });
});
