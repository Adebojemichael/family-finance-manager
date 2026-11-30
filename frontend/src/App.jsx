import { useEffect, useState } from "react";
import { getCurrentUser } from "./api/auth";
import { getHouseholds } from "./api/households";
import AuthForm from "./components/AuthForm";
import HouseholdPanel from "./components/HouseholdPanel";
import LedgerDashboard from "./components/LedgerDashboard";


function App() {
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);

  // Households state for the currently logged-in user
  const [households, setHouseholds] = useState([]);
  const [selectedHouseholdId, setSelectedHouseholdId] = useState(null);
  const [loadingHouseholds, setLoadingHouseholds] = useState(false);
  const [householdsError, setHouseholdsError] = useState("");

  // 1. Restore an existing login session when the page loads or refreshes
  useEffect(() => {
    async function restoreSession() {
      const savedToken = localStorage.getItem("auth_token");

      if (!savedToken) {
        setCheckingSession(false);
        return;
      }

      try {
        const result = await getCurrentUser();
        setUser(result.data);
      } catch {
        localStorage.removeItem("auth_token");
        setUser(null);
      } finally {
        setCheckingSession(false);
      }
    }

    restoreSession();
  }, []);

  // 2. Fetch the logged-in user's households whenever `user` changes
  useEffect(() => {
    if (!user) {
      return;
    }

    let cancelled = false;

    async function loadHouseholds() {
      setLoadingHouseholds(true);
      setHouseholdsError("");

      try {
        const result = await getHouseholds();

        if (cancelled) return;

        setHouseholds(result.data);

        // Automatically select the first household if the user has at least one
        if (result.data.length > 0) {
          setSelectedHouseholdId(result.data[0].id);
        } else {
          setSelectedHouseholdId(null);
        }
      } catch (err) {
        if (!cancelled) {
          setHouseholdsError(err.message);
        }
      } finally {
        if (!cancelled) {
          setLoadingHouseholds(false);
        }
      }
    }

    loadHouseholds();

    // Cleanup prevents setting state if the user logs out mid-request
    return () => {
      cancelled = true;
    };
  }, [user]);

  function handleAuthSuccess(token, userData) {
    localStorage.setItem("auth_token", token);
    setUser(userData);
  }

  function handleLogout() {
    localStorage.removeItem("auth_token");
    setUser(null);
    setHouseholds([]);
    setSelectedHouseholdId(null);
    setHouseholdsError("");
  }

  // Append newly created household to state and select it immediately
  function handleHouseholdCreated(newHousehold) {
    setHouseholds((prev) => [...prev, newHousehold]);
    setSelectedHouseholdId(newHousehold.id);
  }

  // Derive the full active household object from the selected ID
  const selectedHousehold =
    households.find((h) => h.id === selectedHouseholdId) || null;

  if (checkingSession) {
    return (
      <main className="app-loading">
        <p>Loading session...</p>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="app-auth">
        <AuthForm onAuthSuccess={handleAuthSuccess} />
      </main>
    );
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <h1>Family Finance Manager</h1>
        <div className="user-controls">
          <span>
            {user.full_name} ({user.email})
          </span>
          <button type="button" onClick={handleLogout}>
            Log out
          </button>
        </div>
      </header>

      <main className="app-main">
        <HouseholdPanel
          households={households}
          selectedHouseholdId={selectedHouseholdId}
          onSelectHousehold={setSelectedHouseholdId}
          onHouseholdCreated={handleHouseholdCreated}
          loading={loadingHouseholds}
          error={householdsError}
        />

        <section className="workspace-area">
          {selectedHousehold ? (
            <div className="active-household-banner">
              <h2>{selectedHousehold.name}</h2>
              <p>
                Currency: {selectedHousehold.currency_code} | Role:{" "}
                {selectedHousehold.role}
              </p>
              <p>Next step: load this household's balance summary, categories, and transactions here.</p>
            </div>
          ) : (
            <p>Select or create a household to view its financial ledger.</p>
          )}
        </section>
        <section className="workspace-area">
          {selectedHousehold ? (
            <LedgerDashboard household={selectedHousehold} />
          ) : (
            <p>Select or create a household to view its financial ledger.</p>
          )}
        </section>
      </main>
    </div>
  );
}


export default App;