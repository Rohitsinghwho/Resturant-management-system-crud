import { Router } from "express";
import { validate } from "../middleware/validate.js";
import {
  createCustomerSchema,
  updateCustomerSchema,
  listCustomersQuerySchema,
} from "../schemas/customer.schema.js";
import {
  listCustomersHandler,
  createCustomerHandler,
  updateCustomerHandler,
  deleteCustomerHandler,
  getCustomerHandler,
} from "../controller/customer.controller.js";

const router = Router();

router.get("/", validate(listCustomersQuerySchema, "query"), listCustomersHandler);
router.post("/", validate(createCustomerSchema), createCustomerHandler);
router.get("/:id", getCustomerHandler);
router.patch("/:id", validate(updateCustomerSchema), updateCustomerHandler);
router.delete("/:id", deleteCustomerHandler);

export default router;