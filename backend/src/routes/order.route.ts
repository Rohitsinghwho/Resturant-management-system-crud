import { Router } from "express";
import { validate } from "../middleware/validate.js";
import {
  createOrderSchema,
  updateOrderStatusSchema,
  addOrderItemSchema,
  listOrdersQuerySchema,
} from "../schemas/order.schema.js";
import {
  listOrdersHandler,
  getOrderHandler,
  createOrderHandler,
  updateOrderStatusHandler,
  addOrderItemHandler,
  deleteOrderItemHandler,
} from "../controller/order.controller.js";

const router = Router();

router.get("/", validate(listOrdersQuerySchema, "query"), listOrdersHandler);
router.post("/", validate(createOrderSchema), createOrderHandler);
router.get("/:order_id", getOrderHandler);
router.patch(
  "/:order_id/status",
  validate(updateOrderStatusSchema),
  updateOrderStatusHandler
);
router.post("/:order_id/items", validate(addOrderItemSchema), addOrderItemHandler);
router.delete("/:order_id/items/:item_id", deleteOrderItemHandler);

export default router;