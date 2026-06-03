import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

const HASH_PREFIX = "scrypt";
const KEY_LENGTH = 64;

export function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, KEY_LENGTH).toString("hex");

  return `${HASH_PREFIX}$${KEY_LENGTH}$${salt}$${hash}`;
}

export function verifyPassword(password: string, passwordHash: string) {
  const [prefix, keyLengthValue, salt, storedHash] = passwordHash.split("$");
  const keyLength = Number(keyLengthValue);

  if (prefix !== HASH_PREFIX || !salt || !storedHash || !keyLength) {
    return false;
  }

  const derivedHash = scryptSync(password, salt, keyLength).toString("hex");
  const storedBuffer = Buffer.from(storedHash, "hex");
  const derivedBuffer = Buffer.from(derivedHash, "hex");

  return (
    storedBuffer.length === derivedBuffer.length &&
    timingSafeEqual(storedBuffer, derivedBuffer)
  );
}
