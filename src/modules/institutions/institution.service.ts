import { ApiError } from "../../common/errors/api-error.js";
import { sendMail } from "../../utils/mailer.js";
import { generateNumericOtp, hashOtp, verifyOtpHash } from "../../utils/otp.js";
import { hashPassword } from "../../utils/password.js";
import { InstitutionRepository } from "./institution.repository.js";
import type {
  CreateInstitutionInput,
  ListInstitutionsQuery,
  SendIqacOtpInput,
  VerifyIqacOtpInput,
} from "./institution.schemas.js";

const otpTtlMinutes = 10;
const maxOtpAttempts = 5;

export class InstitutionService {
  constructor(
    private readonly institutionRepository = new InstitutionRepository(),
  ) {}

  async list(query: ListInstitutionsQuery) {
    const [institutions, total] = await this.institutionRepository.findMany(query);

    return {
      data: institutions,
      meta: {
        page: query.page,
        pageSize: query.pageSize,
        total,
        totalPages: Math.ceil(total / query.pageSize),
      },
    };
  }

  async sendIqacOtp(input: SendIqacOtpInput) {
    const existingUser = await this.institutionRepository.findUserByEmail(
      input.email,
    );

    if (existingUser) {
      throw new ApiError(
        409,
        "IQAC_EMAIL_EXISTS",
        "A user already exists with this IQAC email.",
      );
    }

    const otp = generateNumericOtp();
    const expiresAt = new Date(Date.now() + otpTtlMinutes * 60 * 1000);

    await this.institutionRepository.createOtpVerification(
      input.email,
      hashOtp(input.email, otp),
      expiresAt,
    );

    await sendMail({
      subject: "IQAMS IQAC email verification OTP",
      text: `Your IQAMS IQAC verification OTP is ${otp}. It expires in ${otpTtlMinutes} minutes.`,
      to: input.email,
    });

    return {
      expiresAt,
    };
  }

  async verifyIqacOtp(input: VerifyIqacOtpInput) {
    const otpVerification =
      await this.institutionRepository.findLatestOtpVerification(input.email);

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
        undefined,
        otpVerification.otpHash,
      )
    ) {
      await this.institutionRepository.markOtpAttempt(otpVerification.id);
      throw new ApiError(400, "INVALID_OTP", "The OTP is incorrect.");
    }

    const verifiedOtp = await this.institutionRepository.markOtpVerified(
      otpVerification.id,
    );

    return {
      verificationId: verifiedOtp.id,
    };
  }

  async create(input: CreateInstitutionInput, createdById: string) {
    const existingUser = await this.institutionRepository.findUserByEmail(
      input.iqacEmail,
    );

    if (existingUser) {
      throw new ApiError(
        409,
        "IQAC_EMAIL_EXISTS",
        "A user already exists with this IQAC email.",
      );
    }

    const verifiedOtp = await this.institutionRepository.findVerifiedOtp(
      input.iqacOtpVerificationId,
      input.iqacEmail,
    );

    if (!verifiedOtp) {
      throw new ApiError(
        400,
        "IQAC_EMAIL_NOT_VERIFIED",
        "Please verify the IQAC email before saving.",
      );
    }

    return this.institutionRepository.createInstitutionWithIqac({
      createdById,
      establishmentYear: input.establishmentYear,
      institutionType: input.institutionType,
      iqacEmail: input.iqacEmail,
      iqacName: input.iqacName,
      iqacOtpVerificationId: input.iqacOtpVerificationId,
      iqacPasswordHash: hashPassword(input.iqacPassword),
      name: input.name,
      ownershipType: input.ownershipType,
    });
  }
}
