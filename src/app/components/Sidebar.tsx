import type { LucideIcon } from "lucide-react";
import {
  CalendarClock,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Map,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { roleLabel, roleProfile, type Role } from "../domain/workflow";

export type Screen =
  | "login"
  | "dashboard"
  | "prediksi-wilayah"
  | "prediksi-horizon"
  | "pantau-aksi";

interface NavigationItem {
  screen: Screen;
  label: string;
  icon: LucideIcon;
  roles: Role[];
}
const allRoles: Role[] = ["provinsi", "kabkota", "bpp", "ppl"];

export const navigationItems: NavigationItem[] = [
  { screen: "dashboard", label: "Ringkasan", icon: LayoutDashboard, roles: allRoles },
  { screen: "prediksi-wilayah", label: "Outlook Risiko", icon: Map, roles: ["provinsi", "kabkota"] },
  { screen: "prediksi-horizon", label: "Outlook 1–3 Bulan", icon: CalendarClock, roles: ["provinsi", "kabkota"] },
  { screen: "pantau-aksi", label: "Pantau & Aksi", icon: ClipboardList, roles: allRoles },
];

export function Sidebar({
  currentScreen,
  onNavigate,
  role,
  onLogout,
  collapsed,
  onToggle,
}: {
  currentScreen: Screen;
  onNavigate: (screen: Screen) => void;
  role: Role;
  onLogout: () => void;
  collapsed: boolean;
  onToggle: () => void;
}) {
  const visibleItems = navigationItems.filter((item) => item.roles.includes(role));

  return (
    <aside className={`app-sidebar${collapsed ? " is-collapsed" : ""}`}>
      <div className="app-sidebar-brand">
        <div className="app-sidebar-identity">
          <div className="app-sidebar-logo"><img src="/logo-kendali-padi.png" alt="" /></div>
          <div className="app-sidebar-brand-copy">
            <div className="app-sidebar-title">KENDALI <span>PADI</span></div>
            <div className="app-sidebar-subtitle">Dinas Pertanian Jawa Timur</div>
          </div>
        </div>
        <button className="app-sidebar-toggle" onClick={onToggle} aria-label={collapsed ? "Buka sidebar" : "Tutup sidebar"} title={collapsed ? "Buka sidebar" : "Tutup sidebar"}>
          {collapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
        </button>
      </div>

      <div className="app-sidebar-context">
        <span>Ruang kerja</span>
        <strong>{roleLabel[role]}</strong>
      </div>

      <nav className="app-sidebar-navigation" aria-label="Navigasi utama">
        <span className="app-sidebar-section-label">Menu utama</span>
        {visibleItems.map(({ screen, label, icon: Icon }) => {
          const active = currentScreen === screen;
          return (
            <button key={screen} className={active ? "is-active" : ""} onClick={() => onNavigate(screen)} title={collapsed ? label : undefined}>
              <Icon size={17} strokeWidth={2} />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>

      <div className="app-sidebar-footer">
        <div className="app-sidebar-user">
          <span>{roleProfile[role].initials}</span>
          <div><strong>{roleProfile[role].name}</strong><small>{roleLabel[role]}</small></div>
        </div>
        <button className="app-logout-button" onClick={onLogout} title={collapsed ? "Keluar" : undefined}><LogOut size={16} /><span>Keluar</span></button>
      </div>
    </aside>
  );
}
