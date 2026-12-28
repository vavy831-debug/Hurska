import { randomBytes, scrypt, timingSafeEqual, createHash } from 'node:crypto';
import { promisify } from 'node:util';
const derive = promisify(scrypt);
export const digest = value => createHash('sha256').update(value).digest('hex');
export async function hash(password,salt=randomBytes(16).toString('hex')) {
  return salt+':'+(await derive(password,salt,64)).toString('hex');
}
export async function matches(password,encoded) {
  const candidate=await hash(password,encoded.split(':')[0]);
  return timingSafeEqual(Buffer.from(candidate),Buffer.from(encoded));
}
