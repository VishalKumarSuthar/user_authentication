import { Link, Route, Routes } from "react-router-dom";
import AddProduct from "./components/AddProduct";
import EditProduct from "./components/EditProduct";
import Navbar from "./components/Navbar";
import ProductDetail from "./components/ProductDetail";
import ProductList from "./components/ProductList";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./pages/Login";
import Register from "./pages/Register";

function NotFound() {
  return (
    <main className="page container">
      <div className="state-panel error-state">
        <p className="error-code">404</p>
        <h1>Page not found</h1>
        <p>The page you’re looking for does not exist or may have moved.</p>
        <Link to="/" className="button button-primary">Back to products</Link>
      </div>
    </main>
  );
}

function App() {
  return (
    <div className="app-shell">
      <Navbar />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<ProductList />} />
          <Route path="/products/add" element={<AddProduct />} />
          <Route path="/products/:id" element={<ProductDetail />} />
          <Route path="/products/:id/edit" element={<EditProduct />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
      <footer className="site-footer"><div className="container">Product Manager · Simple catalogue management</div></footer>
    </div>
  );
}

export default App;
