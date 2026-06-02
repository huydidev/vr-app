import { BrowserRouter, Routes, Route } from "react-router-dom";
import AdminLayout from "./layouts/AdminLayout";
import ClientLayout from "./layouts/ClientLayout";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/layout" element={<AdminLayout />} />
        <Route path="/layoutClient" element={<ClientLayout />} />
      </Routes>
    </BrowserRouter>
  );
}
export default App;
