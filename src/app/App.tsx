import { useState } from "react";
import { Sidebar } from "./components/Sidebar";
import { AuthenticationPage } from "./components/AuthenticationPage";
import { Dashboard } from "./components/Dashboard";
import { PrediksiHorizon } from "./components/PrediksiHorizon";
import { PantauAksi } from "./components/PantauAksi";
import { RisikoWilayah } from "./components/RisikoWilayah";
import { OperationalDashboard } from "./components/OperationalDashboard";
import { ApplicationHeader } from "./components/ApplicationHeader";
import type { Screen } from "./components/Sidebar";
import type { Role } from "./domain/workflow";

export default function App() {
  const [screen, setScreen] = useState<Screen>("login");
  const [role, setRole] = useState<Role>("kabkota");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => localStorage.getItem("kendali-padi.sidebar-collapsed") === "true");

  function handleLogin(selectedRole: Role) {
    setRole(selectedRole);
    setScreen("dashboard");
  }

  function toggleSidebar() {
    setSidebarCollapsed((current) => {
      localStorage.setItem("kendali-padi.sidebar-collapsed", String(!current));
      return !current;
    });
  }

  if (screen === "login") {
    return <AuthenticationPage onLogin={handleLogin} />;
  }

  return (
    <div className="app-shell">
      <Sidebar
        currentScreen={screen}
        onNavigate={setScreen}
        role={role}
        onLogout={() => setScreen("login")}
        collapsed={sidebarCollapsed}
        onToggle={toggleSidebar}
      />
      <div className="app-workspace">
        <ApplicationHeader screen={screen} role={role} />
        <main className="app-content">
          {screen === "dashboard" && role === "provinsi" && <Dashboard />}
          {screen === "dashboard" && role !== "provinsi" && <OperationalDashboard role={role} onOpenWorkflow={() => setScreen("pantau-aksi")} />}
          {screen === "prediksi-wilayah" && (role === "provinsi" || role === "kabkota") && <RisikoWilayah role={role} />}
          {screen === "prediksi-horizon" && (role === "provinsi" || role === "kabkota") && <PrediksiHorizon role={role} />}
          {screen === "pantau-aksi" && <PantauAksi role={role} />}
        </main>
      </div>
    </div>
  );
}
