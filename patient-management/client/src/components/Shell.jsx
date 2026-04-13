import { Link, NavLink } from "react-router-dom";

export default function Shell({
  title,
  subtitle,
  actions,
  sidebarTitle,
  sidebarLinks,
  children
}) {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link to="/" className="brand">
          <span className="brand-mark">CA</span>
          <div>
            <strong>CareAxis</strong>
            <span>Mini EMR Suite</span>
          </div>
        </Link>
        <div className="sidebar-block">
          <p className="sidebar-label">{sidebarTitle}</p>
          <nav className="nav-list">
            {sidebarLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  isActive ? "nav-link nav-link-active" : "nav-link"
                }
              >
                <span>{item.label}</span>
                {item.meta ? <small>{item.meta}</small> : null}
              </NavLink>
            ))}
          </nav>
        </div>
      </aside>
      <main className="content">
        <header className="page-header">
          <div>
            <p className="eyebrow">Unified care operations</p>
            <h1>{title}</h1>
            <p className="subtitle">{subtitle}</p>
          </div>
          {actions ? <div className="header-actions">{actions}</div> : null}
        </header>
        {children}
      </main>
    </div>
  );
}
