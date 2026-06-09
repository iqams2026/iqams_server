import { ApiError } from "../../common/errors/api-error.js";
import { createApiToken } from "../../utils/api-token.js";
import { sendMail } from "../../utils/mailer.js";
import { generateNumericOtp, hashOtp, verifyOtpHash } from "../../utils/otp.js";
import { hashPassword, verifyPassword } from "../../utils/password.js";
import { AuthRepository } from "./auth.repository.js";
import type {
  LoginInput,
  ResetForgotPasswordInput,
  SendForgotPasswordOtpInput,
  VerifyForgotPasswordOtpInput,
} from "./auth.schemas.js";

const invalidCredentialsError = new ApiError(
  401,
  "INVALID_CREDENTIALS",
  "Invalid email or password",
);
const roleEmailMismatchError = new ApiError(
  403,
  "EMAIL_NOT_REGISTERED_FOR_ROLE",
  "Your mail is not signed in for this role.",
);
const passwordResetOtpBasePurpose = "PASSWORD_RESET";
const passwordResetOtpTtlMinutes = 10;
const maxOtpAttempts = 5;

function getPasswordResetOtpPurpose(role: LoginInput["role"]) {
  return `${passwordResetOtpBasePurpose}:${role}`;
}

export class AuthService {
  constructor(private readonly authRepository = new AuthRepository()) {}

  async login(input: LoginInput) {
    console.log("[auth.login] Checking User table for email:", input.email);

    const user = await this.authRepository.findActiveUserByEmail(input.email);

    if (!user) {
      console.log("[auth.login] No active user found for email:", input.email);
      throw invalidCredentialsError;
    }

    console.log("[auth.login] Active user found:", {
      email: user.email,
      id: user.id,
      role: user.role,
    });

    if (user.role !== input.role) {
      console.log("[auth.login] Role mismatch for email:", input.email);
      throw roleEmailMismatchError;
    }

    if (!verifyPassword(input.password, user.passwordHash)) {
      console.log("[auth.login] Password check failed for email:", input.email);
      throw invalidCredentialsError;
    }

    console.log("[auth.login] Password check passed for email:", input.email);

    const apiAccessToken = createApiToken({
      id: user.id,
      institutionId: user.institutionId,
      role: user.role,
    });

    return {
      id: user.id,
      email: user.email,
      name: user.fullName,
      role: user.role,
      apiAccessToken,
    };
  }

  async sendForgotPasswordOtp(input: SendForgotPasswordOtpInput) {
    const expiresAt = new Date(
      Date.now() + passwordResetOtpTtlMinutes * 60 * 1000,
    );
    const user = await this.authRepository.findActiveUserByEmailAndRole(
      input.email,
      input.role,
    );

    if (!user) {
      throw roleEmailMismatchError;
    }

    const otp = generateNumericOtp();
    const purpose = getPasswordResetOtpPurpose(input.role);

    await this.authRepository.createPasswordResetOtpVerification(
      input.email,
      hashOtp(input.email, otp, purpose),
      expiresAt,
      purpose,
    );

    await sendMail({
      html: [
        "<p>Hello,</p>",
        `<p>Your IQAMS password reset OTP is <strong>${otp}</strong>.</p>`,
        `<p>This OTP expires in ${passwordResetOtpTtlMinutes} minutes. If you did not request this, you can ignore this email.</p>`,
      ].join(""),
      subject: "IQAMS password reset OTP",
      text: `Your IQAMS password reset OTP is ${otp}. It expires in ${passwordResetOtpTtlMinutes} minutes. If you did not request this, you can ignore this email.`,
      to: input.email,
    });

    return {
      expiresAt,
      message: "Password reset OTP has been sent to your registered email.",
    };
  }

  async verifyForgotPasswordOtp(input: VerifyForgotPasswordOtpInput) {
    const purpose = getPasswordResetOtpPurpose(input.role);
    const otpVerification =
      await this.authRepository.findLatestPasswordResetOtpVerification(
        input.email,
        purpose,
      );

    if (!otpVerification || otpVerification.expiresAt < new Date()) {
      throw new ApiError(
        400,
        "OTP_EXPIRED",
        "The OTP is invalid or has expired.",
      );
    }

    if (otpVerification.attempts >= maxOtpAttempts) {
      throw new ApiError(
        429,
        "OTP_ATTEMPTS_EXCEEDED",
        "Too many OTP attempts. Please request a new OTP.",
      );
    }

    if (
      !verifyOtpHash(
        input.email,
        input.otp,
        purpose,
        otpVerification.otpHash,
      )
    ) {
      await this.authRepository.markOtpAttempt(otpVerification.id);
      throw new ApiError(400, "INVALID_OTP", "The OTP is incorrect.");
    }

    const verifiedOtp = await this.authRepository.markOtpVerified(
      otpVerification.id,
    );

    return {
      verificationId: verifiedOtp.id,
    };
  }

  async resetForgotPassword(input: ResetForgotPasswordInput) {
    const user = await this.authRepository.findActiveUserByEmailAndRole(
      input.email,
      input.role,
    );

    if (!user) {
      throw roleEmailMismatchError;
    }

    const verifiedOtp = await this.authRepository.findVerifiedPasswordResetOtp(
      input.verificationId,
      input.email,
      getPasswordResetOtpPurpose(input.role),
    );

    if (!verifiedOtp) {
      throw new ApiError(
        400,
        "PASSWORD_RESET_INVALID",
        "Please verify the OTP before resetting password.",
      );
    }

    await this.authRepository.resetPasswordWithOtp({
      email: input.email,
      passwordHash: hashPassword(input.newPassword),
      verificationId: input.verificationId,
    });

    return {
      message: "Password reset successfully. You can now sign in.",
    };
  }
}
