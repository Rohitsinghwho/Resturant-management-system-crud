import { z } from "zod";


export const orderStatusSchema = z.enum([
  "CONFIRMED",
  "PREPARING",
  "READY",
  "COMPLETED",
  "CANCELLED",
]);


const orderItemInputSchema = z.object({
  itemName: z.string().min(1, "itemName is required"),
  quantity: z.number().int().positive("quantity must be greater than 0"),
  unitPrice: z.number().nonnegative("unitPrice cannot be negative"),
});


export const addOrderItemSchema = orderItemInputSchema;


const orderCustomerInputSchema = z.object({
  id: z.string().uuid().nullable().optional(),
  name: z.string().min(1),
  email: z.string().email().nullable(),
  phone: z.string().min(1),
});


export const createOrderSchema = z.object({
  customer: orderCustomerInputSchema,
  items: z
    .array(orderItemInputSchema)
    .min(1, "Order must contain at least one item"),
});


export const updateOrderStatusSchema = z.object({
  status: orderStatusSchema,
});


export const listOrdersQuerySchema = z.object({
  search: z.string().optional(),
  status: orderStatusSchema.optional(),
  customerId: z.string().uuid().optional(),
  page: z.coerce.number().int().positive().optional(),
  size: z.coerce.number().int().positive().optional(),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type AddOrderItemInput = z.infer<typeof addOrderItemSchema>;
export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>;
export type ListOrdersQuery = z.infer<typeof listOrdersQuerySchema>;