import { prisma } from "../db/client.js";
import type { CreateCustomerInput, UpdateCustomerInput } from "../schemas/customer.schema.js";
import ApiError from "../types/AppError.js";

export async function listCustomers(params: {
  search?: string;
  page?: number;
  size?: number;
}) {
  const page = params.page ?? 1;
  const size = params.size ?? 20;

  // Search by name OR phone — "search" in the contract doesn't specify
  // which fields, so matching both is the most useful interpretation.
  const where = params.search
    ? {
        OR: [
          { name: { contains: params.search, mode: "insensitive" as const } },
          { phone: { contains: params.search } },
        ],
      }
    : {};

  const [data, total] = await Promise.all([
    prisma.customer.findMany({
      where,
      skip: (page - 1) * size,
      take: size,
      orderBy: { createdAt: "desc" },
    }),
    prisma.customer.count({ where }),
  ]);

  return {
    data,
    pagination: {
      page,
      size,
      total,
      totalPages: Math.ceil(total / size),
    },
  };
}

export async function createCustomer(input: CreateCustomerInput) {
  const existing = await prisma.customer.findUnique({
    where: { phone: input.phone },
  });

  if (existing) {
    throw ApiError.fromCode(
      "RESOURCE_ALREADY_EXISTS",
      `A customer with phone ${input.phone} already exists`
    );
  }

  return prisma.customer.create({ data: input });
}

export async function updateCustomer(id: string, input: UpdateCustomerInput) {
  const existing = await prisma.customer.findUnique({ where: { id } });
  if (!existing) {
    throw ApiError.fromCode("RESOURCE_NOT_FOUND", `Customer ${id} not found`);
  }

  if (input.phone) {
    const phoneOwner = await prisma.customer.findUnique({
      where: { phone: input.phone },
    });
    if (phoneOwner && phoneOwner.id !== id) {
      throw ApiError.fromCode(
        "RESOURCE_ALREADY_EXISTS",
        `A customer with phone ${input.phone} already exists`
      );
    }
  }

  return prisma.customer.update({ where: { id }, data: input });
}

export async function deleteCustomer(id: string) {
  const existing = await prisma.customer.findUnique({ where: { id } });
  if (!existing) {
    throw ApiError.fromCode("RESOURCE_NOT_FOUND", `Customer ${id} not found`);
  }

  await prisma.customer.delete({ where: { id } });
}

export async function getCustomerById(id: string) {
  const customer = await prisma.customer.findUnique({ where: { id } });
  if (!customer) {
    throw ApiError.fromCode("RESOURCE_NOT_FOUND", `Customer ${id} not found`);
  }
  return customer;
}