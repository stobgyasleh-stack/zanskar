import crypto from "node:crypto";

const N = 2 ** 16, R = 8, P = 1, LEN = 64;
const derive = (password: string, salt: Buffer, n: number, r: number, p: number, len: number) =>
  new Promise<Buffer>((resolve, reject) =>
    crypto.scrypt(password.normalize("NFKC"), salt, len, { N: n, r, p, maxmem: 256 * n * r }, (e, k) => (e ? reject(e) : resolve(k))),
  );

export const MIN_PASSWORD = 12;

export async function hashPassword(password: string) {
  const salt = crypto.randomBytes(16);
  return `scrypt$${N}$${R}$${P}$${salt.toString("base64")}$${(await derive(password, salt, N, R, P, LEN)).toString("base64")}`;
}

export async function verifyPassword(password: string, stored: string) {
  const [scheme, n, r, p, salt, hash] = stored.split("$");
  if (scheme !== "scrypt" || !hash) return false;
  const expected = Buffer.from(hash, "base64");
  const actual = await derive(password, Buffer.from(salt, "base64"), +n, +r, +p, expected.length);
  return crypto.timingSafeEqual(expected, actual);
}
