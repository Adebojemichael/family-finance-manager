import { useEffect, useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { getCurrentUser } from "./api/auth";
import { getHouseholds } from "./api/households";
import LandingPage from "./components/LandingPage";
import AuthForm from "./components/AuthForm";
import AppNavbar from "./components/AppNavbar";
import HouseholdPanel from "./components/HouseholdPanel";
import LedgerDashboard from "./components/LedgerDashboard";
import MembersSection from "./components/MembersSection";
import ProfilePage from "./components/ProfilePage";

function App() {
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);

  const [households, setHouseholds] = useState([]);
  const [selectedHouseholdId, setSelectedHouseholdId] = useState(null);
  const [loadingHouseholds, setLoadingHouseholds] = useState(false);
  const [householdsError, setHouseholdsError] = useState("");

  // 1. Restore session on page load or refresh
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

  // 2. Fetch households whenever the logged-in user changes
  useEffect(() => {
    if (!user) return;

    let cancelled = false;

    async function loadHouseholds() {
      setLoadingHouseholds(true);
      setHouseholdsError("");

      try {
        const result = await getHouseholds();
        if (cancelled) return;

        setHouseholds(result.data);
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

  function handleHouseholdCreated(newHousehold) {
    setHouseholds((prev) => [...prev, newHousehold]);
    setSelectedHouseholdId(newHousehold.id);
  }

  const selectedHousehold =
    households.find((h) => String(h.id) === String(selectedHouseholdId)) || null;

  if (checkingSession) {
    return (
      <main className="min-vh-100 d-flex flex-column align-items-center justify-content-center gap-3">
        <span className="mac-brand-mark" style={{ width: "3.2rem", height: "3.2rem" }}>
          FF
        </span>
        <div className="d-flex align-items-center gap-2 mac-subtle small fw-semibold">
          <span className="spinner-border spinner-border-sm" />
          Loading session...
        </div>
      </main>
    );
  }

  // Logged-out routes: Public Landing Page + Login + Register
  if (!user) {
    return (
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route
          path="/login"
          element={<AuthForm initialMode="login" onAuthSuccess={handleAuthSuccess} />}
        />
        <Route
          path="/register"
          element={<AuthForm initialMode="register" onAuthSuccess={handleAuthSuccess} />}
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    );
  }

  // Fallback shown if a newly registered user has 0 households yet
  const noHouseholdFallback = loadingHouseholds ? (
    <div className="mac-card p-5 text-center mac-subtle">
      <span className="spinner-border spinner-border-sm me-2" />
      Loading your households...
    </div>
  ) : (
    <HouseholdPanel
      households={households}
      selectedHouseholdId={selectedHouseholdId}
      onSelectHousehold={setSelectedHouseholdId}
      onHouseholdCreated={handleHouseholdCreated}
      loading={loadingHouseholds}
      error={householdsError}
    />
  );

  // Logged-in routes: Mobile-First Navbar + Routed MAC Workspace
  return (
    <div className="min-vh-100">
      <AppNavbar
        user={user}
        households={households}
        selectedHouseholdId={selectedHouseholdId}
        onSelectHousehold={setSelectedHouseholdId}
        onLogout={handleLogout}
      />

      <main className="container py-4 mac-app-shell">
        <Routes>
          <Route
            path="/overview"
            element={
              selectedHousehold ? (
                <LedgerDashboard household={selectedHousehold} view="overview" />
              ) : (
                noHouseholdFallback
              )
            }
          />
          <Route
            path="/transactions"
            element={
              selectedHousehold ? (
                <LedgerDashboard household={selectedHousehold} view="transactions" />
              ) : (
                noHouseholdFallback
              )
            }
          />
          <Route
            path="/categories"
            element={
              selectedHousehold ? (
                <LedgerDashboard household={selectedHousehold} view="categories" />
              ) : (
                noHouseholdFallback
              )
            }
          />
          <Route
            path="/members"
            element={
              selectedHousehold ? (
                <MembersSection household={selectedHousehold} />
              ) : (
                noHouseholdFallback
              )
            }
          />
          <Route
            path="/profile"
            element={
              <ProfilePage
                user={user}
                households={households}
                selectedHouseholdId={selectedHouseholdId}
                onSelectHousehold={setSelectedHouseholdId}
                onHouseholdCreated={handleHouseholdCreated}
                loadingHouseholds={loadingHouseholds}
                householdsError={householdsError}
                onLogout={handleLogout}
              />
            }
          />
          <Route path="*" element={<Navigate to="/overview" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;