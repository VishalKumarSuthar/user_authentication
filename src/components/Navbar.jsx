import { NavLink } from "react-router-dom";

function Navbar() {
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
          <NavLink to="/" end className={getLinkClass}>
            Home
          </NavLink>
          <NavLink to="/products/add" className={getLinkClass}>
            <span aria-hidden="true">＋</span> Add Product
          </NavLink>
        </div>
      </nav>
    </header>
  );
}

export default Navbar;
