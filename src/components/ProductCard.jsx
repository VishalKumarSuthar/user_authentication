import { useState } from "react";
import { Link } from "react-router-dom";

const PLACEHOLDER_IMAGE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 800 600'%3E%3Crect width='800' height='600' fill='%23e8edf5'/%3E%3Cg fill='none' stroke='%2394a3b8' stroke-width='22'%3E%3Crect x='245' y='155' width='310' height='290' rx='24'/%3E%3Ccircle cx='350' cy='250' r='43'/%3E%3Cpath d='m270 400 115-110 75 70 55-50 40 38'/%3E%3C/g%3E%3C/svg%3E";

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

function ProductCard({ product, onDelete, isDeleting }) {
  const [imageFailed, setImageFailed] = useState(false);
  const description = product.description?.trim() || "No description available.";

  return (
    <article className="product-card">
      <div className="product-image-wrap">
        <img
          className="product-image"
          src={!imageFailed && product.image ? product.image : PLACEHOLDER_IMAGE}
          alt={product.image && !imageFailed ? product.name : "Product placeholder"}
          onError={() => setImageFailed(true)}
        />
        <span className={`stock-badge ${Number(product.stock) === 0 ? "out" : ""}`}>
          {Number(product.stock) === 0 ? "Out of stock" : `${product.stock} in stock`}
        </span>
      </div>

      <div className="product-card-body">
        <p className="category-label">{product.category || "Uncategorized"}</p>
        <h2>{product.name}</h2>
        <p className="card-description">{description}</p>
        <p className="product-price">
          {currencyFormatter.format(Number(product.price) || 0)}
        </p>

        <div className="card-actions" aria-label={`Actions for ${product.name}`}>
          <Link className="button button-primary button-small" to={`/products/${product._id}`}>
            View details
          </Link>
          <Link className="button button-secondary button-small" to={`/products/${product._id}/edit`}>
            Edit
          </Link>
          <button
            className="button button-danger-ghost button-small"
            type="button"
            onClick={() => onDelete(product._id, product.name)}
            disabled={isDeleting}
          >
            {isDeleting ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>
    </article>
  );
}

export default ProductCard;
