import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Navbar() {
  const { user, logout, isAuthenticated } = useAuth();

  const getLinkClass = ({ isActive }) =>
    `nav-link${isActive ? " active" : ""}`;

  return (
    <header className="site-header">
      <nav className="navbar container" aria-label="Main navigation">
        <NavLink to="/" className="brand" aria-label="Product Manager home">
          <span className="brand-mark" aria-hidden="true">P</span>
          <span>Product Manager</span>
        </NavLink>

        <div className="nav-links">
          {isAuthenticated ? (
            <>
              <NavLink to="/" end className={getLinkClass}>
                Products
              </NavLink>
              <NavLink to="/products/add" className={getLinkClass}>
                <span aria-hidden="true">＋</span> Add Product
              </NavLink>
              <span className="nav-user">{user?.name || "User"}</span>
              <button className="nav-link nav-button" type="button" onClick={logout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={getLinkClass}>
                Login
              </NavLink>
              <NavLink to="/register" className={getLinkClass}>
                Register
              </NavLink>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}

export default Navbar;
