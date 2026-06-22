import express from "express";
import cors from "cors";
import { prisma } from "./db/client.js";
import { errorHandler } from "./middleware/errorHandler.js";
import customerRoutes from "./routes/customer.route.js";
import orderRoutes from "./routes/order.route.js";

const app = express();
const PORT = process.env.PORT ?? 5000;

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/v1/customers", customerRoutes);
app.use("/api/v1/orders", orderRoutes);


app.use(errorHandler);

async function start() {
  try {
    await prisma.$connect();
    console.log("Database connected successfully");
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("Failed to start server:", err);
    process.exit(1);
  }
}

start();