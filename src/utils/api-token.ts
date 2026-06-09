import { createHmac, timingSafeEqual } from "node:crypto";

const tokenTtlSeconds = 60 * 60 * 8;

type ApiTokenPayload = {
  exp: number;
  id: string;
  institutionId?: string | null;
  role: string;
};

function getTokenSecret() {
  return (
    process.env.API_TOKEN_SECRET ??
    process.env.AUTH_TOKEN_SECRET ??
    process.env.NEXTAUTH_SECRET ??
    "iqams-local-development-token-secret"
  );
}

function base64UrlEncode(value: string) {
  return Buffer.from(value).toString("base64url");
}

function base64UrlDecode(value: string) {
  return Buffer.from(value, "base64url").toString("utf8");
}

function sign(value: string) {
  return createHmac("sha256", getTokenSecret()).update(value).digest("base64url");
}

export function createApiToken(payload: Omit<ApiTokenPayload, "exp">) {
  const tokenPayload: ApiTokenPayload = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + tokenTtlSeconds,
  };
  const encodedPayload = base64UrlEncode(JSON.stringify(tokenPayload));
  const signature = sign(encodedPayload);

  return `${encodedPayload}.${signature}`;
}

export function verifyApiToken(token: string): ApiTokenPayload | null {
  const [encodedPayload, signature] = token.split(".");

  if (!encodedPayload || !signature) {
    return null;
  }

  const expectedSignature = sign(encodedPayload);
  const signatureBuffer = Buffer.from(signature);
  const expectedSignatureBuffer = Buffer.from(expectedSignature);

  if (signatureBuffer.length !== expectedSignatureBuffer.length) {
    return null;
  }

  if (!timingSafeEqual(signatureBuffer, expectedSignatureBuffer)) {
    return null;
  }

  try {
    const payload = JSON.parse(base64UrlDecode(encodedPayload)) as ApiTokenPayload;

    if (!payload.id || !payload.role || payload.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}
