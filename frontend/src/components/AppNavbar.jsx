import { NavLink, Link } from "react-router-dom";

const NAV_ITEMS = [
  { to: "/overview", label: "Overview", icon: "bi-grid-1x2-fill" },
  { to: "/transactions", label: "Ledger", icon: "bi-arrow-left-right" },
  { to: "/categories", label: "Categories", icon: "bi-tags-fill" },
  { to: "/members", label: "Members", icon: "bi-people-fill" },
];

function getInitials(name, email) {
  const source = (name || email || "U").trim();
  const parts = source.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export default function AppNavbar({
  user,
  households = [],
  selectedHouseholdId,
  onSelectHousehold,
  onLogout,
}) {
  const initials = getInitials(user?.full_name, user?.email);

  return (
    <>
      {/* Sticky Top Header (Desktop + Slim Mobile Header) */}
      <header className="mac-topbar py-2 py-lg-3">
        <div className="container d-flex align-items-center justify-content-between gap-2">
          {/* Left: Brand + Household Switcher */}
          <div className="d-flex align-items-center gap-2 gap-md-3 min-w-0">
            <Link
              to="/overview"
              className="d-flex align-items-center gap-2 text-decoration-none text-dark flex-shrink-0"
            >
              <span className="mac-brand-mark">FF</span>
              <span className="fw-bold d-none d-xl-inline mac-heading">
                FamilyFinance
              </span>
            </Link>

            {households.length > 0 && (
              <select
                aria-label="Active household"
                className="form-select form-select-sm rounded-pill fw-semibold"
                style={{ maxWidth: "11.5rem" }}
                value={selectedHouseholdId || ""}
                onChange={(e) => onSelectHousehold?.(Number(e.target.value))}
              >
                {households.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.name} ({h.currency_code})
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Center: Desktop Nav Links (hidden on phones; bottom bar takes over) */}
          <nav className="d-none d-lg-flex align-items-center gap-1">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `mac-nav-link ${isActive ? "active" : ""}`
                }
              >
                <i className={`bi ${item.icon}`} />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>

          {/* Right: Profile Avatar Pill + Logout */}
          <div className="d-flex align-items-center gap-2 flex-shrink-0">
            <Link to="/profile" className="mac-avatar-pill" title="Profile">
              <span className="mac-avatar-circle">
                {user?.avatar_url ? (
                  <img src={user.avatar_url} alt={user.full_name || "User"} />
                ) : (
                  initials
                )}
              </span>
              <span className="d-none d-sm-inline text-truncate" style={{ maxWidth: "8rem" }}>
                {user?.full_name || user?.email || "Account"}
              </span>
            </Link>

            <button
              type="button"
              onClick={onLogout}
              className="btn-mac btn-mac-outline btn-mac-circle"
              title="Log out"
              aria-label="Log out"
            >
              <i className="bi bi-box-arrow-right" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Fixed Bottom Tab Bar (phones & tablets below 992px) */}
      <nav className="mac-bottom-nav d-lg-none" aria-label="Mobile navigation">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `mac-bottom-item ${isActive ? "active" : ""}`
            }
          >
            <i className={`bi ${item.icon}`} />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </>
  );
}