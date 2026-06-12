import { ApiError } from "../../common/errors/api-error.js";
import { sendMail } from "../../utils/mailer.js";
import {
  consumeVerifiedOtp,
  getOtp,
  markOtpAttempt,
  markOtpVerified,
  storeOtp,
} from "../../utils/otp-cache.js";
import { generateNumericOtp, hashOtp, verifyOtpHash } from "../../utils/otp.js";
import { hashPassword } from "../../utils/password.js";
import { FacultyRepository } from "./faculty.repository.js";
import type {
  CreateFacultyInput,
  ListFacultyQuery,
  SendFacultyOtpInput,
  VerifyFacultyOtpInput,
} from "./faculty.schemas.js";

const missingScopeError = new ApiError(
  403,
  "HOD_INSTITUTION_SCOPE_REQUIRED",
  "Your HOD account is not linked to an institution.",
);

const missingDepartmentError = new ApiError(
  403,
  "HOD_DEPARTMENT_SCOPE_REQUIRED",
  "Your HOD account is not linked to a department.",
);
const facultyOtpPurpose = "FACULTY_ACCOUNT";
const facultyOtpTtlMinutes = 10;
const maxOtpAttempts = 5;

export class FacultyService {
  constructor(private readonly facultyRepository = new FacultyRepository()) {}

  async list(
    query: ListFacultyQuery,
    userId: string,
    institutionId?: string | null,
  ) {
    const departmentId = await this.getHodDepartmentId(userId, institutionId);
    const [faculty, total] = await this.facultyRepository.findMany(
      query,
      departmentId,
    );

    return {
      data: faculty,
      meta: {
        page: query.page,
        pageSize: query.pageSize,
        total,
        totalPages: Math.ceil(total / query.pageSize),
      },
    };
  }

  async sendOtp(input: SendFacultyOtpInput) {
    await this.ensureUniqueEmail(input.email);

    const otp = generateNumericOtp();
    const expiresAt = new Date(Date.now() + facultyOtpTtlMinutes * 60 * 1000);

    storeOtp({
      email: input.email,
      expiresAt,
      otpHash: hashOtp(input.email, otp, facultyOtpPurpose),
      purpose: facultyOtpPurpose,
    });

    await sendMail({
      subject: "IQAMS faculty email verification OTP",
      text: `Your IQAMS faculty verification OTP is ${otp}. It expires in ${facultyOtpTtlMinutes} minutes.`,
      to: input.email,
    });

    return {
      expiresAt,
    };
  }

  async verifyOtp(input: VerifyFacultyOtpInput) {
    const otpVerification = getOtp(input.email, facultyOtpPurpose);

    if (!otpVerification) {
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
        facultyOtpPurpose,
        otpVerification.otpHash,
      )
    ) {
      markOtpAttempt(otpVerification.id);
      throw new ApiError(400, "INVALID_OTP", "The OTP is incorrect.");
    }

    const verifiedOtp = markOtpVerified(otpVerification.id);

    if (!verifiedOtp) {
      throw new ApiError(
        400,
        "OTP_EXPIRED",
        "The OTP is invalid or has expired.",
      );
    }

    return {
      verificationId: verifiedOtp.id,
    };
  }

  async create(
    input: CreateFacultyInput,
    createdById: string,
    institutionId?: string | null,
  ) {
    const departmentId = await this.getHodDepartmentId(
      createdById,
      institutionId,
    );

    await this.ensureUniqueEmail(input.email);
    await this.ensureUniqueEmployeeCode(input.employeeCode);

    const isVerifiedOtp = consumeVerifiedOtp(
      input.facultyOtpVerificationId,
      input.email,
      facultyOtpPurpose,
    );

    if (!isVerifiedOtp) {
      throw new ApiError(
        400,
        "FACULTY_EMAIL_NOT_VERIFIED",
        "Please verify the faculty email before saving.",
      );
    }

    return this.facultyRepository.createFaculty({
      createdById,
      departmentId,
      faculty: input,
      institutionId: this.requireInstitutionScope(institutionId),
      passwordHash: hashPassword(input.password),
    });
  }

  private requireInstitutionScope(institutionId?: string | null) {
    if (!institutionId) {
      throw missingScopeError;
    }

    return institutionId;
  }

  private async getHodDepartmentId(
    userId: string,
    institutionId?: string | null,
  ) {
    const scopedInstitutionId = this.requireInstitutionScope(institutionId);
    const hod = await this.facultyRepository.findHodDepartment(
      userId,
      scopedInstitutionId,
    );

    if (!hod?.faculty?.departmentId) {
      throw missingDepartmentError;
    }

    return hod.faculty.departmentId;
  }

  private async ensureUniqueEmail(email: string) {
    const [existingUser, existingFaculty] = await Promise.all([
      this.facultyRepository.findUserByEmail(email),
      this.facultyRepository.findFacultyByEmail(email),
    ]);

    if (existingUser || existingFaculty) {
      throw new ApiError(
        409,
        "FACULTY_EMAIL_EXISTS",
        "A user or faculty member already exists with this email.",
      );
    }
  }

  private async ensureUniqueEmployeeCode(employeeCode: string) {
    const existingFaculty =
      await this.facultyRepository.findFacultyByEmployeeCode(employeeCode);

    if (existingFaculty) {
      throw new ApiError(
        409,
        "FACULTY_EMPLOYEE_CODE_EXISTS",
        "A faculty member already exists with this employee code.",
      );
    }
  }
}
