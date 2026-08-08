import { ReactNode } from "react";
import { RefreshCw, AlertTriangle } from "lucide-react";
import type { CsvStatus } from "../lib/useCsv";

export function PageHeader({
  title,
  description,
  status,
  lastUpdated,
  action,
}: {
  title: string;
  description?: string;
  status?: CsvStatus;
  lastUpdated?: Date | null;
  action?: ReactNode;
}) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "space-between",
        gap: 16,
        padding: "18px 22px",
        borderBottom: "1px solid var(--border)",
        background: "var(--card)",
      }}
    >
      <div>
        <h1 style={{ fontSize: "var(--font-size-xl)", fontWeight: 700, color: "var(--foreground)", margin: 0 }}>
          {title}
        </h1>
        {description && (
          <p style={{ fontSize: "var(--font-size-md)", color: "var(--muted-foreground)", margin: "4px 0 0" }}>
            {description}
          </p>
        )}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        {status && <LiveBadge status={status} lastUpdated={lastUpdated} />}
        {action}
      </div>
    </div>
  );
}

export function LiveBadge({ status, lastUpdated }: { status: CsvStatus; lastUpdated?: Date | null }) {
  const label =
    status === "error"
      ? "Gagal memuat"
      : lastUpdated
      ? `Diperbarui ${lastUpdated.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}`
      : "Memuat data…";
  const color = status === "error" ? "#B3261E" : "#14532D";
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 6,
        fontSize: "var(--font-size-sm)",
        fontWeight: 600,
        color,
        background: status === "error" ? "#FBEAE9" : "#E7F1E9",
        border: `1px solid ${status === "error" ? "#F1B8B5" : "#B9D8C1"}`,
        borderRadius: 999,
        padding: "5px 12px",
      }}
    >
      {status === "error" ? (
        <AlertTriangle size={13} />
      ) : (
        <RefreshCw size={13} className={status === "loading" ? "spin" : undefined} />
      )}
      {label}
    </div>
  );
}

export function StatCard({
  icon,
  label,
  value,
  hint,
  accent = "var(--primary)",
}: {
  icon: ReactNode;
  label: string;
  value: string | number;
  hint?: string;
  accent?: string;
}) {
  return (
    <div
      style={{
        background: "var(--card)",
        border: "1px solid var(--border)",
        borderRadius: 8,
        padding: "15px 16px",
        display: "flex",
        flexDirection: "column",
        gap: 10,
        minWidth: 0,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontSize: "var(--font-size-sm)", fontWeight: 600, color: "var(--muted-foreground)" }}>{label}</span>
        <div
          style={{
            width: 30,
            height: 30,
            borderRadius: 8,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: accent + "1a",
            color: accent,
          }}
        >
          {icon}
        </div>
      </div>
      <div style={{ fontSize: "var(--font-size-2xl)", fontWeight: 700, color: "var(--foreground)" }}>{value}</div>
      {hint && <div style={{ fontSize: "var(--font-size-sm)", color: "var(--muted-foreground)" }}>{hint}</div>}
    </div>
  );
}

export function SectionCard({
  title,
  description,
  action,
  children,
  style,
}: {
  title?: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  style?: React.CSSProperties;
}) {
  return (
    <div
      style={{
        background: "var(--card)",
        border: "1px solid var(--border)",
        borderRadius: 8,
        padding: 16,
        display: "flex",
        flexDirection: "column",
        gap: 14,
        minWidth: 0,
        ...style,
      }}
    >
      {(title || action) && (
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>
          <div>
            {title && <h3 style={{ fontSize: "var(--font-size-base)", fontWeight: 700, margin: 0, color: "var(--foreground)" }}>{title}</h3>}
            {description && (
              <p style={{ fontSize: "var(--font-size-sm)", color: "var(--muted-foreground)", margin: "3px 0 0" }}>{description}</p>
            )}
          </div>
          {action}
        </div>
      )}
      {children}
    </div>
  );
}

export function RiskPill({ label, color }: { label: string; color: string }) {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        fontSize: "var(--font-size-xs)",
        fontWeight: 700,
        color,
        background: color + "15",
        border: `1px solid ${color}40`,
        borderRadius: 4,
        padding: "3px 9px",
      }}
    >
      <span style={{ width: 6, height: 6, borderRadius: 999, background: color }} />
      {label}
    </span>
  );
}

export function EmptyState({ text }: { text: string }) {
  return (
    <div style={{ padding: "28px 12px", textAlign: "center", color: "var(--muted-foreground)", fontSize: "var(--font-size-md)" }}>
      {text}
    </div>
  );
}
