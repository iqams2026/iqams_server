import { z } from "zod";

export const listDepartmentsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().max(100).optional(),
});

export const departmentIdParamsSchema = z.object({
  id: z.uuid(),
});

export const createDepartmentSchema = z.object({
  name: z.string().trim().min(1, "Department name is required.").max(200),
});

export const updateDepartmentSchema = createDepartmentSchema;

export type CreateDepartmentInput = z.infer<typeof createDepartmentSchema>;
export type DepartmentIdParams = z.infer<typeof departmentIdParamsSchema>;
export type ListDepartmentsQuery = z.infer<typeof listDepartmentsQuerySchema>;
export type UpdateDepartmentInput = z.infer<typeof updateDepartmentSchema>;
