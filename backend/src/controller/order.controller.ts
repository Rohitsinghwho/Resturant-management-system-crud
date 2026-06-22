import type { Request, Response } from "express";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { getParam } from "../utils/get-params.js";
import ApiResponse from "../types/ApiResponse.js";
import {
  listOrders,
  getOrderById,
  createOrder,
  updateOrderStatus,
  addOrderItem,
  deleteOrderItem,
} from "../services/order.service.js";

export const listOrdersHandler = asyncHandler(async (req: Request, res: Response) => {
  const { search, status, customerId, page, size } = req.query as {
    search?: string;
    status?: string;
    customerId?: string;
    page?: number;
    size?: number;
  };

  const result = await listOrders({ search, status, customerId, page, size });

  res.status(200).json(ApiResponse.paginated(result.data, result.pagination));
});

export const getOrderHandler = asyncHandler(async (req: Request, res: Response) => {
  const order = await getOrderById(getParam(req, "order_id"));
  res.status(200).json(ApiResponse.of(order));
});

export const createOrderHandler = asyncHandler(async (req: Request, res: Response) => {
  const order = await createOrder(req.body);
  res.status(201).json(ApiResponse.of(order));
});

export const updateOrderStatusHandler = asyncHandler(async (req: Request, res: Response) => {
  const order = await updateOrderStatus(getParam(req, "order_id"), req.body);
  res.status(200).json(ApiResponse.of(order));
});

export const addOrderItemHandler = asyncHandler(async (req: Request, res: Response) => {
  const order = await addOrderItem(getParam(req, "order_id"), req.body);
  res.status(201).json(ApiResponse.of(order));
});

export const deleteOrderItemHandler = asyncHandler(async (req: Request, res: Response) => {
  const order = await deleteOrderItem(getParam(req, "order_id"), getParam(req, "item_id"));
  res.status(200).json(ApiResponse.of(order));
});