import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getCategoryByFilename } from "../api/categories";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

function ProductDetailsPage() {
  const { filename } = useParams();
  const [product, setProduct] = useState(null);
  const [statusMessage, setStatusMessage] = useState("");

  useEffect(() => {
    getCategoryByFilename(filename)
      .then((data) => {
        setProduct(data);
      })
      .catch((error) => {
        setStatusMessage(error.message);
      });
  }, [filename]);

  if (statusMessage) {
    return (
      <main className="page-stack">
        <div className="notice">{statusMessage}</div>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="page-stack">
        <div className="notice">Loading product...</div>
      </main>
    );
  }

  return (
    <main className="page-stack">
      <Link to="/" className="cta-link">
        Back to catalog
      </Link>

      <section className="detail-layout">
        <img src={`${API_BASE_URL}${product.url}`} alt={product.category} />

        <div className="detail-copy">
          <p className="eyebrow">{product.category}</p>
          <h1>{product.description}</h1>
          <div className="product-meta">
            <span>Rs. {product.price}</span>
            <span>{product.rating} / 5</span>
          </div>
          <ul className="detail-list">
            {product.productDetails.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}

export default ProductDetailsPage;
