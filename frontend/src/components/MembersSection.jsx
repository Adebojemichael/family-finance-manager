import { useEffect, useState } from "react";
import { getHouseholdMembers, addHouseholdMember } from "../api/members";

function MembersSection({ household }) {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  // Invite form state (visible to ADMINs only)
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("MEMBER");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const isAdmin = household.role === "ADMIN";

  useEffect(() => {
    let cancelled = false;

    async function loadMembers() {
      setLoading(true);
      setLoadError("");
      setFormError("");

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
    setSubmitting(true);

    try {
      const result = await addHouseholdMember(household.id, { email, role });
      setMembers((prev) => [...prev, result.data]);
      setEmail("");
      setRole("MEMBER");
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="members-section">
      <h3>Household Members</h3>

      {loading && <p>Loading members...</p>}

      {loadError && (
        <p className="form-error" role="alert">
          {loadError}
        </p>
      )}

      {!loading && !loadError && (
        <>
          <ul className="member-list">
            {members.map((member) => (
              <li key={member.id} className="member-item">
                <div className="member-info">
                  <span className="member-name">{member.full_name}</span>
                  <span className="member-email">{member.email}</span>
                </div>
                <span className="category-badge">{member.role}</span>
              </li>
            ))}
          </ul>

          {isAdmin && (
            <form className="member-form" onSubmit={handleAddMember}>
              <div className="form-group">
                <label htmlFor="member-email">Add registered user by email</label>
                <input
                  id="member-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. amaka@example.com"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="member-role">Role</label>
                <select
                  id="member-role"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                >
                  <option value="MEMBER">MEMBER</option>
                  <option value="ADMIN">ADMIN</option>
                </select>
              </div>

              {formError && (
                <p className="form-error" role="alert">
                  {formError}
                </p>
              )}

              <button type="submit" disabled={submitting}>
                {submitting ? "Adding..." : "Add member"}
              </button>
            </form>
          )}
        </>
      )}
    </section>
  );
}

export default MembersSection;