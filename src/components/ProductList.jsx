import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { deleteProduct, getProducts } from "../services/api";
import ProductCard from "./ProductCard";

function ProductList() {
  const location = useLocation();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(location.state?.message || "");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [deletingId, setDeletingId] = useState("");

  useEffect(() => {
    let isCurrent = true;

    async function loadProducts() {
      try {
        const data = await getProducts();
        if (isCurrent) setProducts(data);
      } catch (requestError) {
        if (isCurrent) setError(requestError.message);
      } finally {
        if (isCurrent) setLoading(false);
      }
    }

    loadProducts();
    return () => {
      isCurrent = false;
    };
  }, []);

  const categories = [
    "All",
    ...Array.from(
      new Set(products.map((product) => product.category).filter(Boolean)),
    ).sort(),
  ];

  const normalizedSearch = searchTerm.trim().toLowerCase();
  const filteredProducts = products.filter((product) => {
    const matchesName = product.name?.toLowerCase().includes(normalizedSearch);
    const matchesCategory =
      selectedCategory === "All" || product.category === selectedCategory;
    return matchesName && matchesCategory;
  });

  async function handleDelete(id, name) {
    const confirmed = window.confirm(
      `Delete “${name}”? This action cannot be undone.`,
    );
    if (!confirmed) return;

    setDeletingId(id);
    setError("");
    setSuccess("");

    try {
      await deleteProduct(id);
      setProducts((currentProducts) =>
        currentProducts.filter((product) => product._id !== id),
      );
      setSuccess(`${name} was deleted successfully.`);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setDeletingId("");
    }
  }

  return (
    <main className="page container">
      <section className="page-heading list-heading">
        <div>
          <p className="eyebrow">Your catalogue</p>
          <h1>Products</h1>
          <p>Browse, search, and manage all of your products in one place.</p>
        </div>
        <Link to="/products/add" className="button button-primary">
          <span aria-hidden="true">＋</span> Add product
        </Link>
      </section>

      {success && <div className="alert alert-success" role="status">{success}</div>}
      {error && <div className="alert alert-error" role="alert">{error}</div>}

      {!loading && products.length > 0 && (
        <section className="filter-bar" aria-label="Product filters">
          <div className="field filter-field">
            <label htmlFor="product-search">Search products</label>
            <input
              id="product-search"
              type="search"
              placeholder="Search by name..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>
          <div className="field filter-field">
            <label htmlFor="category-filter">Category</label>
            <select
              id="category-filter"
              value={selectedCategory}
              onChange={(event) => setSelectedCategory(event.target.value)}
            >
              {categories.map((category) => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>
          <p className="result-count" aria-live="polite">
            {filteredProducts.length} {filteredProducts.length === 1 ? "product" : "products"}
          </p>
        </section>
      )}

      {loading ? (
        <div className="state-panel" role="status">
          <span className="spinner" aria-hidden="true" />
          <h2>Loading products</h2>
          <p>Getting your catalogue ready...</p>
        </div>
      ) : products.length === 0 && !error ? (
        <div className="state-panel empty-state">
          <span className="state-icon" aria-hidden="true">◇</span>
          <h2>No products yet</h2>
          <p>Add your first product to start building your catalogue.</p>
          <Link to="/products/add" className="button button-primary">Add your first product</Link>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="state-panel empty-state">
          <span className="state-icon" aria-hidden="true">⌕</span>
          <h2>No matching products</h2>
          <p>Try a different search term or category.</p>
          <button
            type="button"
            className="button button-secondary"
            onClick={() => {
              setSearchTerm("");
              setSelectedCategory("All");
            }}
          >
            Clear filters
          </button>
        </div>
      ) : (
        <section className="product-grid" aria-label="Product list">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product._id}
              product={product}
              onDelete={handleDelete}
              isDeleting={deletingId === product._id}
            />
          ))}
        </section>
      )}
    </main>
  );
}

export default ProductList;
