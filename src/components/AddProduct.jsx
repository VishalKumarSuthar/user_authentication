import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createProduct } from "../services/api";

const initialForm = {
  name: "",
  description: "",
  price: "",
  category: "",
  image: "",
  stock: "",
};

function validateProduct(values) {
  const errors = {};
  if (!values.name.trim()) errors.name = "Product name is required.";
  if (!values.description.trim()) errors.description = "Description is required.";
  if (values.price === "" || Number(values.price) <= 0) {
    errors.price = "Price must be greater than zero.";
  }
  if (!values.category.trim()) errors.category = "Category is required.";
  if (values.stock === "" || Number(values.stock) < 0 || !Number.isInteger(Number(values.stock))) {
    errors.stock = "Stock must be a whole number of zero or more.";
  }
  if (values.image.trim()) {
    try {
      const imageUrl = new URL(values.image);
      if (!["http:", "https:"].includes(imageUrl.protocol)) throw new Error();
    } catch {
      errors.image = "Enter a valid http:// or https:// image URL.";
    }
  }
  return errors;
}

function AddProduct() {
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((currentForm) => ({ ...currentForm, [name]: value }));
    if (errors[name]) {
      setErrors((currentErrors) => ({ ...currentErrors, [name]: "" }));
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const validationErrors = validateProduct(form);
    setErrors(validationErrors);
    setApiError("");
    if (Object.keys(validationErrors).length > 0) return;

    setSubmitting(true);
    try {
      await createProduct({
        ...form,
        name: form.name.trim(),
        description: form.description.trim(),
        category: form.category.trim(),
        image: form.image.trim(),
        price: Number(form.price),
        stock: Number(form.stock),
      });
      navigate("/", { state: { message: "Product added successfully." } });
    } catch (requestError) {
      setApiError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="page container narrow-container">
      <div className="breadcrumb"><Link to="/">Products</Link><span>/</span><span>Add product</span></div>
      <section className="page-heading">
        <div>
          <p className="eyebrow">New catalogue item</p>
          <h1>Add a product</h1>
          <p>Enter the details below to add a product to your catalogue.</p>
        </div>
      </section>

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
              <input id="price" name="price" type="number" min="0.01" step="0.01" placeholder="0.00" value={form.price} onChange={handleChange} aria-invalid={Boolean(errors.price)} aria-describedby={errors.price ? "price-error" : undefined} />
              {errors.price && <p className="field-error" id="price-error">{errors.price}</p>}
            </div>
            <div className="field">
              <label htmlFor="stock">Stock quantity <span aria-hidden="true">*</span></label>
              <input id="stock" name="stock" type="number" min="0" step="1" placeholder="0" value={form.stock} onChange={handleChange} aria-invalid={Boolean(errors.stock)} aria-describedby={errors.stock ? "stock-error" : undefined} />
              {errors.stock && <p className="field-error" id="stock-error">{errors.stock}</p>}
            </div>
          </div>

          <div className="field">
            <label htmlFor="category">Category <span aria-hidden="true">*</span></label>
            <input id="category" name="category" placeholder="e.g. Electronics" value={form.category} onChange={handleChange} aria-invalid={Boolean(errors.category)} aria-describedby={errors.category ? "category-error" : undefined} />
            {errors.category && <p className="field-error" id="category-error">{errors.category}</p>}
          </div>

          <div className="field">
            <label htmlFor="image">Image URL <span className="optional">Optional</span></label>
            <input id="image" name="image" type="url" placeholder="https://example.com/product.jpg" value={form.image} onChange={handleChange} aria-invalid={Boolean(errors.image)} aria-describedby={errors.image ? "image-error" : "image-help"} />
            {errors.image ? <p className="field-error" id="image-error">{errors.image}</p> : <p className="field-help" id="image-help">Leave blank to use a placeholder image.</p>}
          </div>
        </div>

        <div className="form-actions">
          <Link className="button button-secondary" to="/">Cancel</Link>
          <button className="button button-primary" type="submit" disabled={submitting}>
            {submitting ? "Adding Product..." : "Add product"}
          </button>
        </div>
      </form>
    </main>
  );
}

export { initialForm, validateProduct };
export default AddProduct;
