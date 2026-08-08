import { Bell, ChevronRight } from "lucide-react";
import { navigationItems, type Screen } from "./Sidebar";
import { roleLabel, type Role } from "../domain/workflow";

export function ApplicationHeader({ screen, role }: { screen: Screen; role: Role }) {
  const pageName = navigationItems.find((item) => item.screen === screen)?.label ?? "Kendali Padi";
  const currentDate = new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date());

  return (
    <header className="app-topbar">
      <div className="app-breadcrumb">
        <span>Kendali Padi</span><ChevronRight size={13} /><strong>{pageName}</strong>
      </div>
      <div className="app-topbar-meta">
        <span className="app-current-date">{currentDate}</span>
        <button className="app-notification-button" aria-label="Notifikasi"><Bell size={17} /><i /></button>
        <div className="app-role-chip"><span>Peran aktif</span><strong>{roleLabel[role]}</strong></div>
      </div>
    </header>
  );
}

