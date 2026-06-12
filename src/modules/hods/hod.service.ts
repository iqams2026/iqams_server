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
import { HodRepository } from "./hod.repository.js";
import type {
  CreateHodInput,
  ListHodsQuery,
  SendHodOtpInput,
  UpdateHodInput,
  VerifyHodOtpInput,
} from "./hod.schemas.js";

const missingScopeError = new ApiError(
  403,
  "IQAC_INSTITUTION_SCOPE_REQUIRED",
  "Your IQAC account is not linked to an institution.",
);
const hodOtpPurpose = "HOD_ACCOUNT";
const hodOtpTtlMinutes = 10;
const maxOtpAttempts = 5;

export class HodService {
  constructor(private readonly hodRepository = new HodRepository()) {}

  async list(query: ListHodsQuery, institutionId?: string | null) {
    const scopedInstitutionId = this.requireInstitutionScope(institutionId);

    if (query.departmentId) {
      await this.ensureDepartmentBelongsToInstitution(
        query.departmentId,
        scopedInstitutionId,
      );
    }

    const [hods, total] = await this.hodRepository.findMany(
      query,
      scopedInstitutionId,
    );

    return {
      data: hods,
      meta: {
        page: query.page,
        pageSize: query.pageSize,
        total,
        totalPages: Math.ceil(total / query.pageSize),
      },
    };
  }

  async listDepartmentOptions(institutionId?: string | null) {
    return this.hodRepository.findDepartmentsByInstitution(
      this.requireInstitutionScope(institutionId),
    );
  }

  async sendOtp(input: SendHodOtpInput) {
    await this.ensureUniqueEmail(input.email);

    const otp = generateNumericOtp();
    const expiresAt = new Date(Date.now() + hodOtpTtlMinutes * 60 * 1000);

    storeOtp({
      email: input.email,
      expiresAt,
      otpHash: hashOtp(input.email, otp, hodOtpPurpose),
      purpose: hodOtpPurpose,
    });

    await sendMail({
      subject: "IQAMS HOD email verification OTP",
      text: `Your IQAMS HOD verification OTP is ${otp}. It expires in ${hodOtpTtlMinutes} minutes.`,
      to: input.email,
    });

    return {
      expiresAt,
    };
  }

  async verifyOtp(input: VerifyHodOtpInput) {
    const otpVerification = getOtp(input.email, hodOtpPurpose);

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
        hodOtpPurpose,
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
    input: CreateHodInput,
    createdById: string,
    institutionId?: string | null,
  ) {
    const scopedInstitutionId = this.requireInstitutionScope(institutionId);

    await this.ensureDepartmentBelongsToInstitution(
      input.departmentId,
      scopedInstitutionId,
    );
    await this.ensureUniqueEmail(input.email);
    await this.ensureUniqueEmployeeCode(input.employeeCode);

    const isVerifiedOtp = consumeVerifiedOtp(
      input.hodOtpVerificationId,
      input.email,
      hodOtpPurpose,
    );

    if (!isVerifiedOtp) {
      throw new ApiError(
        400,
        "HOD_EMAIL_NOT_VERIFIED",
        "Please verify the HOD email before saving.",
      );
    }

    return this.hodRepository.createHod({
      createdById,
      hod: input,
      institutionId: scopedInstitutionId,
      passwordHash: hashPassword(input.password),
    });
  }

  async update(
    id: string,
    input: UpdateHodInput,
    updatedById: string,
    institutionId?: string | null,
  ) {
    const scopedInstitutionId = this.requireInstitutionScope(institutionId);
    await this.ensureHodBelongsToInstitution(id, scopedInstitutionId);
    await this.ensureDepartmentBelongsToInstitution(
      input.departmentId,
      scopedInstitutionId,
    );
    await this.ensureUniqueEmail(input.email, id);
    await this.ensureUniqueEmployeeCode(input.employeeCode, id);

    return this.hodRepository.updateHod(id, input, updatedById);
  }

  async updateStatus(
    id: string,
    isActive: boolean,
    updatedById: string,
    institutionId?: string | null,
  ) {
    const scopedInstitutionId = this.requireInstitutionScope(institutionId);
    await this.ensureHodBelongsToInstitution(id, scopedInstitutionId);

    return this.hodRepository.updateHodStatus(id, isActive, updatedById);
  }

  private requireInstitutionScope(institutionId?: string | null) {
    if (!institutionId) {
      throw missingScopeError;
    }

    return institutionId;
  }

  private async ensureDepartmentBelongsToInstitution(
    departmentId: string,
    institutionId: string,
  ) {
    const department = await this.hodRepository.findDepartmentInInstitution(
      departmentId,
      institutionId,
    );

    if (!department) {
      throw new ApiError(
        404,
        "DEPARTMENT_NOT_FOUND",
        "Department not found for your institution.",
      );
    }
  }

  private async ensureHodBelongsToInstitution(id: string, institutionId: string) {
    const hod = await this.hodRepository.findHodById(id, institutionId);

    if (!hod) {
      throw new ApiError(404, "HOD_NOT_FOUND", "HOD not found.");
    }
  }

  private async ensureUniqueEmail(email: string, excludeFacultyId?: string) {
    const [existingUser, existingFaculty] = await Promise.all([
      this.hodRepository.findUserByEmail(email, excludeFacultyId),
      this.hodRepository.findFacultyByEmail(email, excludeFacultyId),
    ]);

    if (existingUser || existingFaculty) {
      throw new ApiError(
        409,
        "HOD_EMAIL_EXISTS",
        "A user or faculty member already exists with this email.",
      );
    }
  }

  private async ensureUniqueEmployeeCode(
    employeeCode: string,
    excludeFacultyId?: string,
  ) {
    const existingFaculty =
      await this.hodRepository.findFacultyByEmployeeCode(
        employeeCode,
        excludeFacultyId,
      );

    if (existingFaculty) {
      throw new ApiError(
        409,
        "HOD_EMPLOYEE_CODE_EXISTS",
        "A faculty member already exists with this employee code.",
      );
    }
  }
}
