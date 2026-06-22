import { prisma } from "../db/client.js";
import ApiError from "../types/AppError.js";
import type {
  CreateOrderInput,
  AddOrderItemInput,
  UpdateOrderStatusInput,
} from "../schemas/order.schema.js";


const orderInclude = {
  customer: true,
  items: true,
} as const;


const VALID_TRANSITIONS: Record<string, string[]> = {
  CONFIRMED: ["PREPARING", "CANCELLED"],
  PREPARING: ["READY", "CANCELLED"],
  READY: ["COMPLETED", "CANCELLED"],
  COMPLETED: [],
  CANCELLED: [],
};

function toOrderDetails(order: any) {
  const items = order.items.map((item: any) => ({
    itemName: item.itemName,
    quantity: item.quantity,
    unitPrice: Number(item.unitPrice),
    totalPrice: Number(item.unitPrice) * item.quantity,
  }));

  return {
    id: order.id,
    orderNumber: order.orderNumber,
    customerId: order.customerId,
    status: order.status,
    totalAmount: items.reduce((sum: number, i: any) => sum + i.totalPrice, 0),
    itemCount: items.reduce((sum: number, i: any) => sum + i.quantity, 0),
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
    customer: order.customer,
    items,
  };
}

function generateOrderNumber(): string {
  // Simple, readable order number — e.g. ORD-20260621-7421
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const randomPart = Math.floor(1000 + Math.random() * 9000);
  return `ORD-${datePart}-${randomPart}`;
}

export async function listOrders(params: {
  search?: string;
  status?: string;
  customerId?: string;
  page?: number;
  size?: number;
}) {
  const page = params.page ?? 1;
  const size = params.size ?? 20;

  if (params.customerId) {
    const customer = await prisma.customer.findUnique({
      where: { id: params.customerId },
    });
    if (!customer) {
      throw ApiError.fromCode("RESOURCE_NOT_FOUND", "Customer does not exist");
    }
  }

  const where: any = {};
  if (params.status) where.status = params.status;
  if (params.customerId) where.customerId = params.customerId;
  if (params.search) {
    where.OR = [
      { orderNumber: { contains: params.search, mode: "insensitive" } },
      { customer: { name: { contains: params.search, mode: "insensitive" } } },
    ];
  }

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      include: orderInclude,
      skip: (page - 1) * size,
      take: size,
      orderBy: { createdAt: "desc" },
    }),
    prisma.order.count({ where }),
  ]);

  return {
    data: orders.map(toOrderDetails),
    pagination: { page, size, total, totalPages: Math.ceil(total / size) },
  };
}

export async function getOrderById(id: string) {
  const order = await prisma.order.findUnique({
    where: { id },
    include: orderInclude,
  });
  if (!order) {
    throw ApiError.fromCode("RESOURCE_NOT_FOUND", `Order ${id} not found`);
  }
  return toOrderDetails(order);
}

 
export async function createOrder(input: CreateOrderInput) {
  const order = await prisma.$transaction(async (tx) => {
    let customerId: string;
 
    if (input.customer.id) {
      const existing = await tx.customer.findUnique({
        where: { id: input.customer.id },
      });
      if (!existing) {
        throw ApiError.fromCode("RESOURCE_NOT_FOUND", "Customer does not exist");
      }
      customerId = existing.id;
    } else {
      const newCustomer = await tx.customer.create({
        data: {
          name: input.customer.name,
          email: input.customer.email,
          phone: input.customer.phone,
        },
      });
      customerId = newCustomer.id;
    }
 
    return tx.order.create({
      data: {
        orderNumber: generateOrderNumber(),
        customerId,
        status: "CONFIRMED",
        items: {
          create: input.items.map((item) => ({
            itemName: item.itemName,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
          })),
        },
      },
      include: orderInclude,
    });
  });
 
  return toOrderDetails(order);
}

export async function updateOrderStatus(id: string, input: UpdateOrderStatusInput) {
  const order = await prisma.order.findUnique({ where: { id } });
  if (!order) {
    throw ApiError.fromCode("RESOURCE_NOT_FOUND", `Order ${id} not found`);
  }

  const allowedNext = VALID_TRANSITIONS[order.status] ?? [];
  if (!allowedNext.includes(input.status)) {
    throw ApiError.fromCode(
      "INVALID_STATUS_TRANSITION",
      `Cannot transition order from ${order.status} to ${input.status}`
    );
  }

  const updated = await prisma.order.update({
    where: { id },
    data: { status: input.status },
    include: orderInclude,
  });

  return toOrderDetails(updated);
}

export async function addOrderItem(orderId: string, input: AddOrderItemInput) {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) {
    throw ApiError.fromCode("RESOURCE_NOT_FOUND", `Order ${orderId} not found`);
  }

  await prisma.orderItem.create({
    data: {
      orderId,
      itemName: input.itemName,
      quantity: input.quantity,
      unitPrice: input.unitPrice,
    },
  });

  const updated = await prisma.order.findUnique({
    where: { id: orderId },
    include: orderInclude,
  });

  return toOrderDetails(updated);
}

export async function deleteOrderItem(orderId: string, itemId: string) {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) {
    throw ApiError.fromCode("RESOURCE_NOT_FOUND", `Order ${orderId} not found`);
  }

  const item = await prisma.orderItem.findUnique({ where: { id: itemId } });
  if (!item || item.orderId !== orderId) {
    throw ApiError.fromCode("RESOURCE_NOT_FOUND", `Item ${itemId} not found on this order`);
  }

  await prisma.orderItem.delete({ where: { id: itemId } });

  const updated = await prisma.order.findUnique({
    where: { id: orderId },
    include: orderInclude,
  });

  return toOrderDetails(updated);
}