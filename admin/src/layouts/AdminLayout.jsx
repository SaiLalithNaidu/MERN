import { NavLink, Outlet } from "react-router-dom";

function AdminLayout() {
  return (
    <div className="shell">
      <aside className="sidebar">
        <div>
          <p className="eyebrow">Workspace</p>
          <h1>Admin</h1>
        </div>

        <nav className="nav-stack">
          <NavLink to="/dashboard">Dashboard</NavLink>
          <NavLink to="/categories">Categories</NavLink>
        </nav>
      </aside>

      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}

export default AdminLayout;
