import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.string().default('3000'),
  DATABASE_URL: z.string(),
  REDIS_URL: z.string().optional(),
  KEYCLOAK_SERVER_URL: z.string(),
  KEYCLOAK_REALM: z.string().default('chebka'),
  KEYCLOAK_CLIENT_ID: z.string(),
  ALLOWED_ORIGINS: z.string().default('http://localhost:4200'),
  LOG_LEVEL: z.string().default('info')
});

const _env = envSchema.safeParse(process.env);

if (!_env.success) {
  console.error('❌ Configuration d\'environnement invalide :', _env.error.format());
  process.exit(1);
}

export const env = _env.data;
