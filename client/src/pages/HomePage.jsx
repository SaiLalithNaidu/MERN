import { useEffect, useState } from "react";
import { getCategories } from "../api/categories";
import ProductCard from "../components/ProductCard";

function HomePage() {
  const [products, setProducts] = useState([]);
  const [statusMessage, setStatusMessage] = useState("");

  useEffect(() => {
    getCategories()
      .then((data) => {
        setProducts(data.categories || []);
      })
      .catch((error) => {
        setStatusMessage(error.message);
      });
  }, []);

  return (
    <main className="page-stack">
      <section className="client-hero">
        <p className="eyebrow">Client App</p>
        <h1>Browse category-based product cards from the backend API.</h1>
        <p>
          This storefront consumes the same category endpoints used by the admin
          app.
        </p>
      </section>

      {statusMessage ? <div className="notice">{statusMessage}</div> : null}

      <section className="product-grid">
        {products.map((item) => (
          <ProductCard key={item.id} item={item} />
        ))}
      </section>
    </main>
  );
}

export default HomePage;
