import { BrowserRouter, Routes, Route } from "react-router-dom";
import { OrdersPage } from "./pages/OrderPage";
import { OrderDetailPage } from "./pages/OrderDetailPage";
import { CreateOrderPage } from "./pages/CreateOrderPage";
import { CustomersPage } from "./pages/CustomerPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<OrdersPage />} />
        <Route path="/orders/new" element={<CreateOrderPage />} />
        <Route path="/orders/:orderId" element={<OrderDetailPage />} />
        <Route path="/customers" element={<CustomersPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;