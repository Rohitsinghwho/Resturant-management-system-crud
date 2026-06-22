import type { Request, Response } from "express";
import { asyncHandler } from "../middleware/asyncHandler.js";
import ApiResponse from "../types/ApiResponse.js";
import { getParam } from "../utils/get-params.js";

import {
  listCustomers,
  createCustomer,
  updateCustomer,
  deleteCustomer,
  getCustomerById,
} from "../services/customer.service.js";

export const listCustomersHandler = asyncHandler(async (req: Request, res: Response) => {
  const { search, page, size } = req.query as {
    search?: string;
    page?: number;
    size?: number;
  };

  const result = await listCustomers({ search, page, size });

  res.status(200).json(ApiResponse.paginated(result.data, result.pagination));
});

export const createCustomerHandler = asyncHandler(async (req: Request, res: Response) => {
  const customer = await createCustomer(req.body);
  res.status(201).json(ApiResponse.of(customer));
});

export const updateCustomerHandler = asyncHandler(async (req: Request, res: Response) => {
  const customer = await updateCustomer(getParam(req, "id"), req.body);
  res.status(200).json(ApiResponse.of(customer));
});

export const deleteCustomerHandler = asyncHandler(async (req: Request, res: Response) => {
  await deleteCustomer(getParam(req, "id"));
  res.status(204).send();
});

export const getCustomerHandler = asyncHandler(async (req: Request, res: Response) => {
  const customer = await getCustomerById(getParam(req, "id"));
  res.status(200).json(ApiResponse.of(customer));
});