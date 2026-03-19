import { Link, Outlet } from "react-router-dom";

function ClientLayout() {
  return (
    <div className="client-shell">
      <header className="site-header">
        <Link to="/" className="brand">
          Category Store
        </Link>
      </header>

      <Outlet />
    </div>
  );
}

export default ClientLayout;
