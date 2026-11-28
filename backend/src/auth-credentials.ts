import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const deriveKey = promisify(scrypt);

export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString('hex');
  const key = (await deriveKey(password, salt, 64)) as Buffer;
  return salt + ':' + key.toString('hex');
}

export async function verifyPassword(password: string, stored: string | null) {
  if (!stored || !/^[0-9a-f]{32}:[0-9a-f]{128}$/.test(stored)) return false;
  const [salt, hash] = stored.split(':');
  return timingSafeEqual(
    (await deriveKey(password, salt, 64)) as Buffer,
    Buffer.from(hash, 'hex'),
  );
}

export function tokenDigest(token: string) {
  return createHash('sha256').update(token).digest('hex');
}
