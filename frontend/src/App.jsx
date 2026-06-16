import { BrowserRouter, Routes, Route } from "react-router-dom";
import AdminLayout from "./layouts/AdminLayout";
import ClientLayout from "./layouts/ClientLayout";
import ProductList from "./pages/client/ProductList";
import ProductDetail from "./pages/client/ProductDetail";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/layout" element={<AdminLayout />} />
        <Route path="/" element={<ClientLayout />}>
          <Route index element={<ProductList />} />
          <Route path="san-pham" element={<ProductList />} />
          <Route path="san-pham/:id" element={<ProductDetail />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
export default App;
