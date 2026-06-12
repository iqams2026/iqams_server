import { ApiError } from "../../common/errors/api-error.js";
import { AcademicYearRepository } from "./academic-year.repository.js";
import type { SetCurrentAcademicYearInput } from "./academic-year.schemas.js";

const missingScopeError = new ApiError(
  403,
  "IQAC_INSTITUTION_SCOPE_REQUIRED",
  "Your IQAC account is not linked to an institution.",
);

export class AcademicYearService {
  constructor(
    private readonly academicYearRepository = new AcademicYearRepository(),
  ) {}

  list(institutionId?: string | null) {
    return this.academicYearRepository.findManyByInstitution(
      this.requireInstitutionScope(institutionId),
    );
  }

  setCurrent(
    input: SetCurrentAcademicYearInput,
    userId: string,
    institutionId?: string | null,
  ) {
    const scopedInstitutionId = this.requireInstitutionScope(institutionId);
    const rows = buildAcademicYearRows(input.currentAcademicYear);

    return this.academicYearRepository.replaceInstitutionYears(
      scopedInstitutionId,
      rows,
      userId,
    );
  }

  private requireInstitutionScope(institutionId?: string | null) {
    if (!institutionId) {
      throw missingScopeError;
    }

    return institutionId;
  }
}

function buildAcademicYearRows(currentAcademicYear: string) {
  const [startYearText, endYearText] = currentAcademicYear.split("-");
  const startYear = Number(startYearText);
  const endYear = Number(endYearText);
  const expectedEndYear = (startYear + 1) % 100;

  if (endYear !== expectedEndYear) {
    throw new ApiError(
      400,
      "INVALID_ACADEMIC_YEAR",
      "Academic year must be consecutive, for example 2025-26.",
    );
  }

  return Array.from({ length: 10 }, (_, index) => {
    const yearStart = startYear - index;
    const yearEnd = String((yearStart + 1) % 100).padStart(2, "0");

    return {
      currentAcademicYear: `${yearStart}-${yearEnd}`,
      currentYear: index === 0 ? "CAY" : `CAYm${index}`,
    };
  });
}
