import { Link } from "react-router-dom";

const PREVIEW_BARS = [
  { label: "Jul", height: 42, active: false },
  { label: "Aug", height: 64, active: false },
  { label: "Sep", height: 55, active: false },
  { label: "Oct", height: 78, active: false },
  { label: "Nov", height: 94, active: true },
];

const FEATURES = [
  {
    icon: "bi-people-fill",
    title: "Shared Household Ledgers",
    desc: "Invite family members by email and keep every naira tracked in one live ledger.",
  },
  {
    icon: "bi-shield-lock-fill",
    title: "Role-Based Control",
    desc: "Admins control invites and household setup while members record daily transactions safely.",
  },
  {
    icon: "bi-phone-fill",
    title: "Built for Phones First",
    desc: "Check balances, log an expense in seconds, and switch households with one thumb.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-vh-100 d-flex flex-column">
      {/* Public Top Bar */}
      <header className="mac-topbar py-3">
        <div className="container d-flex align-items-center justify-content-between">
          <Link
            to="/"
            className="d-flex align-items-center gap-2 text-decoration-none text-dark"
          >
            <span className="mac-brand-mark">FF</span>
            <span className="fw-bold fs-5 mac-heading">FamilyFinance</span>
          </Link>

          <div className="d-flex align-items-center gap-2">
            <Link to="/login" className="btn-mac btn-mac-sm btn-mac-outline">
              Sign in
            </Link>
            <Link
              to="/register"
              className="btn-mac btn-mac-sm btn-mac-primary d-none d-sm-inline-flex"
            >
              Get started
              <i className="bi bi-arrow-right" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="container my-auto py-4 py-lg-5">
        <div className="row g-4 align-items-center">
          <div className="col-lg-6 mac-reveal" style={{ "--i": 0 }}>
            <span className="mac-badge-lime mb-3">
              <i className="bi bi-stars" />
              Shared family money, finally clear
            </span>

            <h1 className="display-4 mac-display mb-3">
              Track every household naira together.
            </h1>

            <p className="fs-5 mac-subtle mb-4" style={{ maxWidth: "34rem" }}>
              One calm ledger for rent, groceries, school fees, and income—with
              real-time totals and admin-controlled family access.
            </p>

            <div className="d-flex flex-wrap gap-3">
              <Link to="/register" className="btn-mac btn-mac-primary">
                Create free account
                <i className="bi bi-arrow-up-right" />
              </Link>
              <Link to="/login" className="btn-mac btn-mac-outline">
                Sign in to ledger
              </Link>
            </div>
          </div>

          {/* MAC-Style Dark Hero Telemetry Card */}
          <div className="col-lg-6 mac-reveal" style={{ "--i": 1 }}>
            <div className="mac-panel-dark p-4 p-md-5">
              <div className="d-flex align-items-center justify-content-between mb-4">
                <div>
                  <div className="small text-white-50">Household Net Balance</div>
                  <div className="display-6 fw-bold mac-num mt-1">
                    ₦1,245,800
                  </div>
                </div>
                <span className="mac-badge-lime">
                  <i className="bi bi-arrow-up-short fs-6" />
                  +18.4%
                </span>
              </div>

              {/* Animated Rising Bars */}
              <div
                className="d-flex align-items-end justify-content-between gap-2 gap-sm-3 pt-2"
                style={{ height: "160px" }}
              >
                {PREVIEW_BARS.map((bar, idx) => (
                  <div
                    key={bar.label}
                    className="d-flex flex-column align-items-center flex-fill h-100 justify-content-end"
                  >
                    <div
                      className="w-100 rounded-4 mac-bar"
                      style={{
                        "--i": idx,
                        height: `${bar.height}%`,
                        backgroundColor: bar.active
                          ? "var(--mac-primary)"
                          : "rgba(255, 255, 255, 0.14)",
                      }}
                    />
                    <span className="small text-white-50 mt-2">
                      {bar.label}
                    </span>
                  </div>
                ))}
              </div>

              <div className="row g-3 mt-4 pt-3 border-top border-secondary border-opacity-25">
                <div className="col-6">
                  <div className="small text-white-50">Monthly Income</div>
                  <div className="fw-bold fs-5 mac-num text-white">
                    ₦1,850,000
                  </div>
                </div>
                <div className="col-6">
                  <div className="small text-white-50">Monthly Expenses</div>
                  <div
                    className="fw-bold fs-5 mac-num"
                    style={{ color: "var(--mac-danger)" }}
                  >
                    ₦604,200
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Feature Cards */}
        <div className="row g-3 g-md-4 mt-4 mt-lg-5">
          {FEATURES.map((item, idx) => (
            <div
              key={item.title}
              className="col-md-4 mac-reveal"
              style={{ "--i": idx + 2 }}
            >
              <div className="mac-card mac-card-hover p-4 h-100">
                <div
                  className="d-inline-grid mb-3"
                  style={{
                    placeItems: "center",
                    width: "3rem",
                    height: "3rem",
                    borderRadius: "0.95rem",
                    backgroundColor: "var(--mac-primary-soft)",
                    color: "var(--mac-ink)",
                    fontSize: "1.25rem",
                  }}
                >
                  <i className={`bi ${item.icon}`} />
                </div>
                <h2 className="h5 mac-heading mb-2">{item.title}</h2>
                <p className="mac-subtle mb-0 small">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}