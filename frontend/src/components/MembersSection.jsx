import { useEffect, useState } from "react";
import { getHouseholdMembers, addHouseholdMember } from "../api/members";

function getInitials(name, email) {
  const source = (name || email || "M").trim();
  const parts = source.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

function MembersSection({ household }) {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [email, setEmail] = useState("");
  const [role, setRole] = useState("MEMBER");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const isAdmin = household.role === "ADMIN";

  useEffect(() => {
    let cancelled = false;

    async function loadMembers() {
      setLoading(true);
      setLoadError("");
      setFormError("");
      setSuccessMsg("");

      try {
        const result = await getHouseholdMembers(household.id);
        if (!cancelled) {
          setMembers(result.data);
        }
      } catch (err) {
        if (!cancelled) {
          setLoadError(err.message);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadMembers();

    return () => {
      cancelled = true;
    };
  }, [household.id]);

  async function handleAddMember(event) {
    event.preventDefault();
    setFormError("");
    setSuccessMsg("");
    setSubmitting(true);

    try {
      const result = await addHouseholdMember(household.id, { email, role });
      setMembers((prev) => [...prev, result.data]);
      setSuccessMsg(`Added ${result.data.full_name || email} as ${role}.`);
      setEmail("");
      setRole("MEMBER");
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="d-flex flex-column gap-4">
      {/* Page Title */}
      <div className="d-flex flex-wrap align-items-end justify-content-between gap-2 mac-reveal" style={{ "--i": 0 }}>
        <div>
          <span className="mac-badge-lime mb-2">
            <i className="bi bi-people-fill" />
            {household.name}
          </span>
          <h1 className="h2 mac-display mb-0">Household Members</h1>
        </div>
        <span className="mac-subtle small fw-semibold">
          Your role: <strong className="text-dark">{household.role}</strong>
        </span>
      </div>

      {loading && (
        <div className="mac-card p-5 text-center mac-subtle">
          <span className="spinner-border spinner-border-sm me-2" />
          Loading members...
        </div>
      )}

      {loadError && (
        <div className="alert alert-danger rounded-4" role="alert">
          {loadError}
        </div>
      )}

      {!loading && !loadError && (
        <div className="row g-4">
          {/* Member Directory */}
          <div className={isAdmin ? "col-lg-7 mac-reveal" : "col-12 mac-reveal"} style={{ "--i": 1 }}>
            <section className="mac-card p-4 h-100">
              <div className="d-flex align-items-center justify-content-between mb-3">
                <h2 className="h5 mac-heading mb-0">Directory</h2>
                <span className="mac-subtle small fw-semibold">
                  {members.length} {members.length === 1 ? "member" : "members"}
                </span>
              </div>

              <div className="d-flex flex-column gap-2">
                {members.map((member) => (
                  <div
                    key={member.id}
                    className="d-flex align-items-center justify-content-between gap-3 p-3 rounded-4 border"
                    style={{ borderColor: "var(--mac-border-subtle)" }}
                  >
                    <div className="d-flex align-items-center gap-3 min-w-0">
                      <span
                        className="mac-avatar-circle"
                        style={{ width: "2.5rem", height: "2.5rem" }}
                      >
                        {getInitials(member.full_name, member.email)}
                      </span>
                      <div className="min-w-0">
                        <div className="fw-semibold text-truncate">{member.full_name}</div>
                        <div className="small mac-subtle text-truncate">{member.email}</div>
                      </div>
                    </div>

                    <span
                      className={
                        member.role === "ADMIN" ? "mac-badge-lime" : "badge rounded-pill text-bg-light border px-3 py-2"
                      }
                    >
                      {member.role}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Admin-Only Invite Card */}
          {isAdmin && (
            <div className="col-lg-5 mac-reveal" style={{ "--i": 2 }}>
              <section className="mac-card p-4 h-100">
                <h2 className="h5 mac-heading mb-1">Invite Member</h2>
                <p className="mac-subtle small mb-3">
                  Add any registered user to <strong>{household.name}</strong> by email.
                </p>

                <form onSubmit={handleAddMember} className="d-flex flex-column gap-3">
                  <div>
                    <label htmlFor="member-email" className="form-label fw-semibold small">
                      User email
                    </label>
                    <input
                      id="member-email"
                      type="email"
                      className="form-control"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g. amaka@example.com"
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="member-role" className="form-label fw-semibold small">
                      Access role
                    </label>
                    <select
                      id="member-role"
                      className="form-select"
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                    >
                      <option value="MEMBER">MEMBER</option>
                      <option value="ADMIN">ADMIN</option>
                    </select>
                  </div>

                  {formError && (
                    <div className="alert alert-danger rounded-4 py-2 px-3 small mb-0" role="alert">
                      {formError}
                    </div>
                  )}

                  {successMsg && (
                    <div className="alert alert-success rounded-4 py-2 px-3 small mb-0" role="status">
                      <i className="bi bi-check-circle me-2" />
                      {successMsg}
                    </div>
                  )}

                  <button
                    type="submit"
                    className="btn-mac btn-mac-primary w-100"
                    disabled={submitting}
                  >
                    <i className="bi bi-person-plus-fill" />
                    {submitting ? "Adding..." : "Add member"}
                  </button>
                </form>
              </section>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default MembersSection;