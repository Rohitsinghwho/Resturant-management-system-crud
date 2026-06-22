import { z } from "zod";


export const createCustomerSchema = z.object({
  name: z.string().min(1, "name is required"),
  email: z.string().email().nullable(),
  phone: z.string().min(1, "phone is required"),
});


export const updateCustomerSchema = createCustomerSchema.partial();


export const listCustomersQuerySchema = z.object({
  search: z.string().optional(),
  page: z.coerce.number().int().positive().optional(),
  size: z.coerce.number().int().positive().optional(),
});


export type CreateCustomerInput = z.infer<typeof createCustomerSchema>;
export type UpdateCustomerInput = z.infer<typeof updateCustomerSchema>;
export type ListCustomersQuery = z.infer<typeof listCustomersQuerySchema>;