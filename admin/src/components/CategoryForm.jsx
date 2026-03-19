import { useState } from "react";

const initialFormState = {
  category: "",
  description: "",
  price: "",
  rating: "",
  productDetails: "",
  image: null,
};

function CategoryForm({ onSubmit, isSubmitting }) {
  const [formState, setFormState] = useState(initialFormState);

  const handleChange = (event) => {
    const { name, value, files } = event.target;

    setFormState((currentState) => ({
      ...currentState,
      [name]: files ? files[0] : value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const formData = new FormData();
    formData.append("category", formState.category);
    formData.append("description", formState.description);
    formData.append("price", formState.price);
    formData.append("rating", formState.rating);
    formData.append("productDetails", formState.productDetails);
    formData.append("image", formState.image);

    await onSubmit(formData);
    setFormState(initialFormState);
  };

  return (
    <form className="panel form-grid" onSubmit={handleSubmit}>
      <div className="section-heading">
        <h2>New Category</h2>
        <p>Upload a product image with the category metadata required by the API.</p>
      </div>

      <label>
        <span>Category</span>
        <input
          name="category"
          value={formState.category}
          onChange={handleChange}
          placeholder="Laptop"
          required
        />
      </label>

      <label>
        <span>Price</span>
        <input
          name="price"
          type="number"
          min="0"
          step="0.01"
          value={formState.price}
          onChange={handleChange}
          placeholder="49999"
          required
        />
      </label>

      <label>
        <span>Rating</span>
        <input
          name="rating"
          type="number"
          min="0"
          max="5"
          step="0.1"
          value={formState.rating}
          onChange={handleChange}
          placeholder="4.5"
          required
        />
      </label>

      <label className="full-width">
        <span>Description</span>
        <textarea
          name="description"
          rows="4"
          value={formState.description}
          onChange={handleChange}
          placeholder="Short product summary"
          required
        />
      </label>

      <label className="full-width">
        <span>Product Details</span>
        <textarea
          name="productDetails"
          rows="4"
          value={formState.productDetails}
          onChange={handleChange}
          placeholder='Comma separated or JSON array, for example: 8GB RAM, 256GB SSD'
          required
        />
      </label>

      <label className="full-width">
        <span>Image</span>
        <input
          name="image"
          type="file"
          accept="image/*"
          onChange={handleChange}
          required
        />
      </label>

      <button className="button-primary full-width" type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Saving..." : "Create Category"}
      </button>
    </form>
  );
}

export default CategoryForm;
