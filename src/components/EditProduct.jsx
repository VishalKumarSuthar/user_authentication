import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getProductById, updateProduct } from "../services/api";
import { initialForm, validateProduct } from "./AddProduct";

function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let isCurrent = true;
    async function loadProduct() {
      try {
        const product = await getProductById(id);
        if (!product?._id) throw new Error("Product not found.");
        if (isCurrent) {
          setForm({
            name: product.name || "",
            description: product.description || "",
            price: product.price ?? "",
            category: product.category || "",
            image: product.image || "",
            stock: product.stock ?? "",
          });
        }
      } catch (requestError) {
        if (isCurrent) setApiError(requestError.status === 404 ? "Product not found." : requestError.message);
      } finally {
        if (isCurrent) setLoading(false);
      }
    }
    loadProduct();
    return () => { isCurrent = false; };
  }, [id]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((currentForm) => ({ ...currentForm, [name]: value }));
    if (errors[name]) setErrors((currentErrors) => ({ ...currentErrors, [name]: "" }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const validationErrors = validateProduct(form);
    setErrors(validationErrors);
    setApiError("");
    if (Object.keys(validationErrors).length > 0) return;

    setSubmitting(true);
    try {
      await updateProduct(id, {
        ...form,
        name: form.name.trim(),
        description: form.description.trim(),
        category: form.category.trim(),
        image: form.image.trim(),
        price: Number(form.price),
        stock: Number(form.stock),
      });
      navigate(`/products/${id}`, { state: { message: "Product updated successfully." } });
    } catch (requestError) {
      setApiError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <main className="page container"><div className="state-panel" role="status"><span className="spinner" aria-hidden="true" /><h2>Loading product</h2><p>Getting the product ready to edit...</p></div></main>;
  }

  if (apiError && !form.name) {
    return <main className="page container"><div className="state-panel error-state"><span className="state-icon" aria-hidden="true">!</span><h1>Unable to edit product</h1><p>{apiError}</p><Link className="button button-primary" to="/">Back to products</Link></div></main>;
  }

  return (
    <main className="page container narrow-container">
      <div className="breadcrumb"><Link to="/">Products</Link><span>/</span><Link to={`/products/${id}`}>{form.name}</Link><span>/</span><span>Edit</span></div>
      <section className="page-heading"><div><p className="eyebrow">Catalogue item</p><h1>Edit product</h1><p>Update the information for {form.name}.</p></div></section>

      <form className="product-form" onSubmit={handleSubmit} noValidate>
        {apiError && <div className="alert alert-error" role="alert">{apiError}</div>}
        <div className="form-section">
          <h2>Product information</h2>
          <div className="field">
            <label htmlFor="name">Product name <span aria-hidden="true">*</span></label>
            <input id="name" name="name" value={form.name} onChange={handleChange} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "name-error" : undefined} />
            {errors.name && <p className="field-error" id="name-error">{errors.name}</p>}
          </div>
          <div className="field">
            <label htmlFor="description">Description <span aria-hidden="true">*</span></label>
            <textarea id="description" name="description" rows="5" value={form.description} onChange={handleChange} aria-invalid={Boolean(errors.description)} aria-describedby={errors.description ? "description-error" : undefined} />
            {errors.description && <p className="field-error" id="description-error">{errors.description}</p>}
          </div>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="price">Price (USD) <span aria-hidden="true">*</span></label>
              <input id="price" name="price" type="number" min="0.01" step="0.01" value={form.price} onChange={handleChange} aria-invalid={Boolean(errors.price)} aria-describedby={errors.price ? "price-error" : undefined} />
              {errors.price && <p className="field-error" id="price-error">{errors.price}</p>}
            </div>
            <div className="field">
              <label htmlFor="stock">Stock quantity <span aria-hidden="true">*</span></label>
              <input id="stock" name="stock" type="number" min="0" step="1" value={form.stock} onChange={handleChange} aria-invalid={Boolean(errors.stock)} aria-describedby={errors.stock ? "stock-error" : undefined} />
              {errors.stock && <p className="field-error" id="stock-error">{errors.stock}</p>}
            </div>
          </div>
          <div className="field">
            <label htmlFor="category">Category <span aria-hidden="true">*</span></label>
            <input id="category" name="category" value={form.category} onChange={handleChange} aria-invalid={Boolean(errors.category)} aria-describedby={errors.category ? "category-error" : undefined} />
            {errors.category && <p className="field-error" id="category-error">{errors.category}</p>}
          </div>
          <div className="field">
            <label htmlFor="image">Image URL <span className="optional">Optional</span></label>
            <input id="image" name="image" type="url" placeholder="https://example.com/product.jpg" value={form.image} onChange={handleChange} aria-invalid={Boolean(errors.image)} aria-describedby={errors.image ? "image-error" : "image-help"} />
            {errors.image ? <p className="field-error" id="image-error">{errors.image}</p> : <p className="field-help" id="image-help">Leave blank to use a placeholder image.</p>}
          </div>
        </div>
        <div className="form-actions">
          <Link className="button button-secondary" to={`/products/${id}`}>Cancel</Link>
          <button className="button button-primary" type="submit" disabled={submitting}>{submitting ? "Updating Product..." : "Save changes"}</button>
        </div>
      </form>
    </main>
  );
}

export default EditProduct;
