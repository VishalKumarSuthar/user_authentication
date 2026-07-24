import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { deleteProduct, getProductById } from "../services/api";

const PLACEHOLDER_IMAGE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 800 600'%3E%3Crect width='800' height='600' fill='%23e8edf5'/%3E%3Cg fill='none' stroke='%2394a3b8' stroke-width='22'%3E%3Crect x='245' y='155' width='310' height='290' rx='24'/%3E%3Ccircle cx='350' cy='250' r='43'/%3E%3Cpath d='m270 400 115-110 75 70 55-50 40 38'/%3E%3C/g%3E%3C/svg%3E";

const currencyFormatter = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    let isCurrent = true;
    async function loadProduct() {
      try {
        const data = await getProductById(id);
        if (!data?._id) throw new Error("Product not found.");
        if (isCurrent) setProduct(data);
      } catch (requestError) {
        if (isCurrent) setError(requestError.status === 404 ? "Product not found." : requestError.message);
      } finally {
        if (isCurrent) setLoading(false);
      }
    }
    loadProduct();
    return () => { isCurrent = false; };
  }, [id]);

  async function handleDelete() {
    if (!window.confirm(`Delete “${product.name}”? This action cannot be undone.`)) return;
    setDeleting(true);
    setError("");
    try {
      await deleteProduct(id);
      navigate("/", { state: { message: `${product.name} was deleted successfully.` } });
    } catch (requestError) {
      setError(requestError.message);
      setDeleting(false);
    }
  }

  if (loading) {
    return <main className="page container"><div className="state-panel" role="status"><span className="spinner" aria-hidden="true" /><h2>Loading product</h2><p>Fetching product details...</p></div></main>;
  }

  if (!product) {
    return <main className="page container"><div className="state-panel error-state"><span className="state-icon" aria-hidden="true">!</span><h1>Product unavailable</h1><p>{error || "We could not find that product."}</p><Link className="button button-primary" to="/">Back to products</Link></div></main>;
  }

  const createdAt = product.createdAt ? new Date(product.createdAt) : null;
  const createdDate = createdAt && !Number.isNaN(createdAt.getTime())
    ? new Intl.DateTimeFormat("en-US", { dateStyle: "long" }).format(createdAt)
    : "Not available";

  return (
    <main className="page container">
      <div className="breadcrumb"><Link to="/">Products</Link><span>/</span><span>{product.name}</span></div>
      {location.state?.message && <div className="alert alert-success" role="status">{location.state.message}</div>}
      {error && <div className="alert alert-error" role="alert">{error}</div>}

      <article className="product-detail">
        <div className="detail-image-wrap">
          <img src={!imageFailed && product.image ? product.image : PLACEHOLDER_IMAGE} alt={product.image && !imageFailed ? product.name : "Product placeholder"} onError={() => setImageFailed(true)} />
        </div>
        <div className="detail-content">
          <p className="category-label">{product.category || "Uncategorized"}</p>
          <h1>{product.name}</h1>
          <p className="detail-price">{currencyFormatter.format(Number(product.price) || 0)}</p>
          <p className={`detail-stock ${Number(product.stock) === 0 ? "out" : ""}`}>
            <span aria-hidden="true">●</span> {Number(product.stock) === 0 ? "Out of stock" : `${product.stock} units available`}
          </p>
          <div className="detail-description"><h2>Description</h2><p>{product.description || "No description available."}</p></div>
          <dl className="product-meta">
            <div><dt>Product ID</dt><dd>{product._id}</dd></div>
            <div><dt>Category</dt><dd>{product.category || "Uncategorized"}</dd></div>
            <div><dt>Added</dt><dd>{createdDate}</dd></div>
          </dl>
          <div className="detail-actions">
            <Link className="button button-secondary" to="/">← Back</Link>
            <Link className="button button-primary" to={`/products/${id}/edit`}>Edit product</Link>
            <button className="button button-danger" type="button" onClick={handleDelete} disabled={deleting}>{deleting ? "Deleting..." : "Delete product"}</button>
          </div>
        </div>
      </article>
    </main>
  );
}

export default ProductDetail;
