import { ApiError } from "../../common/errors/api-error.js";
import { hashPassword } from "../../utils/password.js";
import { HodRepository } from "./hod.repository.js";
import type {
  CreateHodInput,
  ListHodsQuery,
  UpdateHodInput,
} from "./hod.schemas.js";

const missingScopeError = new ApiError(
  403,
  "IQAC_INSTITUTION_SCOPE_REQUIRED",
  "Your IQAC account is not linked to an institution.",
);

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
