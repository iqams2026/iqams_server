import { ApiError } from "../../common/errors/api-error.js";
import { DepartmentRepository } from "./department.repository.js";
import type {
  CreateDepartmentInput,
  ListDepartmentsQuery,
  UpdateDepartmentInput,
} from "./department.schemas.js";

const missingScopeError = new ApiError(
  403,
  "IQAC_INSTITUTION_SCOPE_REQUIRED",
  "Your IQAC account is not linked to an institution.",
);

export class DepartmentService {
  constructor(
    private readonly departmentRepository = new DepartmentRepository(),
  ) {}

  async list(query: ListDepartmentsQuery, institutionId?: string | null) {
    const scopedInstitutionId = this.requireInstitutionScope(institutionId);
    const [departments, total] = await this.departmentRepository.findMany(
      query,
      scopedInstitutionId,
    );

    return {
      data: departments,
      meta: {
        page: query.page,
        pageSize: query.pageSize,
        total,
        totalPages: Math.ceil(total / query.pageSize),
      },
    };
  }

  async listOptions(institutionId?: string | null) {
    return this.departmentRepository.findOptionsByInstitution(
      this.requireInstitutionScope(institutionId),
    );
  }

  async create(
    input: CreateDepartmentInput,
    createdById: string,
    institutionId?: string | null,
  ) {
    const scopedInstitutionId = this.requireInstitutionScope(institutionId);
    await this.ensureUniqueName(input.name, scopedInstitutionId);

    return this.departmentRepository.create(
      input,
      scopedInstitutionId,
      createdById,
    );
  }

  async update(
    id: string,
    input: UpdateDepartmentInput,
    updatedById: string,
    institutionId?: string | null,
  ) {
    const scopedInstitutionId = this.requireInstitutionScope(institutionId);
    await this.ensureDepartmentBelongsToInstitution(id, scopedInstitutionId);
    await this.ensureUniqueName(input.name, scopedInstitutionId, id);

    return this.departmentRepository.update(id, input, updatedById);
  }

  async delete(
    id: string,
    updatedById: string,
    institutionId?: string | null,
  ) {
    const scopedInstitutionId = this.requireInstitutionScope(institutionId);
    await this.ensureDepartmentBelongsToInstitution(id, scopedInstitutionId);
    await this.ensureDepartmentHasNoActiveRelations(id);

    return this.departmentRepository.softDelete(id, updatedById);
  }

  private requireInstitutionScope(institutionId?: string | null) {
    if (!institutionId) {
      throw missingScopeError;
    }

    return institutionId;
  }

  private async ensureDepartmentBelongsToInstitution(
    id: string,
    institutionId: string,
  ) {
    const department = await this.departmentRepository.findById(
      id,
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

  private async ensureUniqueName(
    name: string,
    institutionId: string,
    excludeId?: string,
  ) {
    const existingDepartment = await this.departmentRepository.findByName(
      name,
      institutionId,
      excludeId,
    );

    if (existingDepartment) {
      throw new ApiError(
        409,
        "DEPARTMENT_NAME_EXISTS",
        "A department already exists with this name.",
      );
    }
  }

  private async ensureDepartmentHasNoActiveRelations(id: string) {
    const department = await this.departmentRepository.countActiveRelations(id);
    const counts = department?._count;

    if (!counts) {
      throw new ApiError(404, "DEPARTMENT_NOT_FOUND", "Department not found.");
    }

    if (counts.events > 0 || counts.faculties > 0 || counts.programs > 0) {
      throw new ApiError(
        409,
        "DEPARTMENT_IN_USE",
        "Department cannot be deleted while it has active programs, faculty, or events.",
      );
    }
  }
}
