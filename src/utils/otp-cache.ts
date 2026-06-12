import { randomUUID } from "node:crypto";

type OtpCacheEntry = {
  attempts: number;
  consumedAt: Date | null;
  email: string;
  expiresAt: Date;
  id: string;
  otpHash: string;
  purpose: string;
  verifiedAt: Date | null;
};

type StoreOtpInput = {
  email: string;
  expiresAt: Date;
  otpHash: string;
  purpose: string;
};

const otpByScope = new Map<string, OtpCacheEntry>();
const scopeByVerificationId = new Map<string, string>();

function getScope(email: string, purpose: string) {
  return `${purpose}:${email}`;
}

function removeEntry(scope: string, entry?: OtpCacheEntry) {
  const cachedEntry = entry ?? otpByScope.get(scope);

  if (cachedEntry) {
    scopeByVerificationId.delete(cachedEntry.id);
  }

  otpByScope.delete(scope);
}

function getActiveEntry(scope: string) {
  const entry = otpByScope.get(scope);

  if (!entry || entry.consumedAt) {
    return null;
  }

  if (entry.expiresAt < new Date()) {
    removeEntry(scope, entry);
    return null;
  }

  return entry;
}

export function storeOtp(input: StoreOtpInput) {
  const scope = getScope(input.email, input.purpose);
  removeEntry(scope);

  const entry: OtpCacheEntry = {
    attempts: 0,
    consumedAt: null,
    email: input.email,
    expiresAt: input.expiresAt,
    id: randomUUID(),
    otpHash: input.otpHash,
    purpose: input.purpose,
    verifiedAt: null,
  };

  otpByScope.set(scope, entry);
  scopeByVerificationId.set(entry.id, scope);

  return {
    id: entry.id,
  };
}

export function getOtp(email: string, purpose: string) {
  return getActiveEntry(getScope(email, purpose));
}

export function markOtpAttempt(id: string) {
  const scope = scopeByVerificationId.get(id);

  if (!scope) {
    return null;
  }

  const entry = getActiveEntry(scope);

  if (!entry) {
    return null;
  }

  entry.attempts += 1;
  return entry;
}

export function markOtpVerified(id: string) {
  const scope = scopeByVerificationId.get(id);

  if (!scope) {
    return null;
  }

  const entry = getActiveEntry(scope);

  if (!entry) {
    return null;
  }

  entry.verifiedAt = new Date();

  return {
    id: entry.id,
  };
}

export function consumeVerifiedOtp(id: string, email: string, purpose: string) {
  const scope = getScope(email, purpose);
  const entry = getActiveEntry(scope);

  if (!entry || entry.id !== id || !entry.verifiedAt) {
    return false;
  }

  entry.consumedAt = new Date();
  removeEntry(scope, entry);

  return true;
}
