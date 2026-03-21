import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function AdminLayout() {
  const { signOut, user } = useAuth();

  return (
    <div className="shell">
      <aside className="sidebar">
        <div>
          <p className="eyebrow">Workspace</p>
          <h1>Admin</h1>
          <p className="sidebar-user">{user?.email}</p>
        </div>

        <nav className="nav-stack">
          <NavLink to="/dashboard">Dashboard</NavLink>
          <NavLink to="/categories">Categories</NavLink>
          <NavLink to="/users">Users</NavLink>
        </nav>

        <button className="sidebar-logout" onClick={signOut} type="button">
          Sign out
        </button>
      </aside>

      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}

export default AdminLayout;
