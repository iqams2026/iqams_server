import { createHmac, randomInt, timingSafeEqual } from "node:crypto";

const defaultOtpSecret = "iqams-local-development-otp-secret";

function getOtpSecret() {
  return (
    process.env.OTP_SECRET ??
    process.env.API_TOKEN_SECRET ??
    process.env.AUTH_TOKEN_SECRET ??
    defaultOtpSecret
  );
}

export function generateNumericOtp() {
  return randomInt(100000, 1000000).toString();
}

export function hashOtp(email: string, otp: string, purpose?: string) {
  const input = purpose ? `${purpose}:${email}:${otp}` : `${email}:${otp}`;

  return createHmac("sha256", getOtpSecret())
    .update(input)
    .digest("hex");
}

export function verifyOtpHash(
  email: string,
  otp: string,
  purpose: string | undefined,
  otpHash: string,
) {
  const expectedHash = hashOtp(email, otp, purpose);
  const expectedBuffer = Buffer.from(expectedHash);
  const storedBuffer = Buffer.from(otpHash);

  return (
    expectedBuffer.length === storedBuffer.length &&
    timingSafeEqual(expectedBuffer, storedBuffer)
  );
}
