import { Link, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ClientLayout() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = () => {
    signOut();
    navigate("/");
  };

  return (
    <div className="client-shell">
      <header className="site-header">
        <Link to="/" className="brand">
          Category Store
        </Link>

        <div className="site-actions">
          {user ? (
            <>
              <span className="user-pill">{user.email}</span>
              <button className="header-button" onClick={handleSignOut} type="button">
                Sign out
              </button>
            </>
          ) : (
            <Link to="/auth" className="header-button">
              Sign in
            </Link>
          )}
        </div>
      </header>

      <Outlet />
    </div>
  );
}

export default ClientLayout;
