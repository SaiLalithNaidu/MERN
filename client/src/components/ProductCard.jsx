import { Link } from "react-router-dom";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

function ProductCard({ item }) {
  return (
    <article className="product-card">
      <img src={`${API_BASE_URL}${item.url}`} alt={item.category} />
      <div className="product-copy">
        <p className="eyebrow">{item.category}</p>
        <h3>{item.description}</h3>
        <div className="product-meta">
          <span>Rs. {item.price}</span>
          <span>{item.rating} / 5</span>
        </div>
        <Link to={`/products/${item.filename}`} className="cta-link">
          View details
        </Link>
      </div>
    </article>
  );
}

export default ProductCard;
