import { ConfigService } from '@nestjs/config';

const DEV_FALLBACK_SECRET = 'dev-secret';

// A guessable signing key lets anyone mint admin tokens, so production
// must refuse to start without a real one.
export function resolveJwtSecret(config: ConfigService): string {
  const secret = config.get<string>('JWT_SECRET');
  if (secret) return secret;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET must be set in production');
  }
  return DEV_FALLBACK_SECRET;
}
