import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getCategories } from "../api/categories";
import ProductCard from "../components/ProductCard";
import { useAuth } from "../context/AuthContext";

function HomePage() {
  const { user } = useAuth();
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
        <h1>Browse products, sign in quickly, and sync customer accounts to admin.</h1>
        <p>
          Client Google sign-ins are stored in the backend and become visible on the admin users page.
        </p>
        <div className="hero-actions">
          <Link to="/auth" className="cta-link">
            {user ? "Manage account" : "Sign in or sign up"}
          </Link>
          <span className="hero-note">{user ? `Signed in as ${user.email}` : "Guest mode enabled"}</span>
        </div>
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
