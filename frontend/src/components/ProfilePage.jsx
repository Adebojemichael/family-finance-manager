import HouseholdPanel from "./HouseholdPanel";

function getInitials(name, email) {
  const source = (name || email || "U").trim();
  const parts = source.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export default function ProfilePage({
  user,
  households,
  selectedHouseholdId,
  onSelectHousehold,
  onHouseholdCreated,
  loadingHouseholds,
  householdsError,
  onLogout,
}) {
  const initials = getInitials(user?.full_name, user?.email);

  return (
    <div className="d-flex flex-column gap-4">
      {/* Dark MAC Profile Header */}
      <section className="mac-panel-dark p-4 p-md-5 mac-reveal" style={{ "--i": 0 }}>
        <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-4">
          <div className="d-flex align-items-center gap-3 gap-md-4">
            <div
              className="mac-avatar-circle flex-shrink-0"
              style={{ width: "4.75rem", height: "4.75rem", fontSize: "1.5rem" }}
            >
              {user?.avatar_url ? (
                <img src={user.avatar_url} alt={user.full_name || "User"} />
              ) : (
                initials
              )}
            </div>

            <div className="min-w-0">
              <span className="mac-badge-lime mb-2">
                <i className="bi bi-person-check-fill" />
                Active Account
              </span>
              <h1 className="h3 mac-heading text-white mb-1 text-truncate">
                {user?.full_name || "Household Member"}
              </h1>
              <p className="text-white-50 mb-0 small text-truncate">
                {user?.email}
              </p>
            </div>
          </div>

          <div className="d-flex flex-wrap gap-2">
            <span className="btn-mac btn-mac-sm btn-mac-outline-light opacity-75">
              <i className="bi bi-camera" />
              Photo upload (Phase 6)
            </span>
            <button
              type="button"
              onClick={onLogout}
              className="btn-mac btn-mac-sm btn-mac-primary"
            >
              <i className="bi bi-box-arrow-right" />
              Log out
            </button>
          </div>
        </div>
      </section>

      {/* Households Switcher & Creation */}
      <div className="mac-reveal" style={{ "--i": 1 }}>
        <HouseholdPanel
          households={households}
          selectedHouseholdId={selectedHouseholdId}
          onSelectHousehold={onSelectHousehold}
          onHouseholdCreated={onHouseholdCreated}
          loading={loadingHouseholds}
          error={householdsError}
        />
      </div>
    </div>
  );
}