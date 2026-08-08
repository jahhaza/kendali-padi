import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import {
  ArrowRight,
  BadgeCheck,
  Building,
  Building2,
  Check,
  ChevronLeft,
  Eye,
  EyeOff,
  LockKeyhole,
  MapPinned,
  ShieldCheck,
  UserCheck,
  UsersRound,
} from "lucide-react";
import { roleProfile, type Role } from "../domain/workflow";

interface AuthenticationPageProps {
  onLogin: (role: Role) => void;
}
interface RegisteredUser {
  name: string;
  nip: string;
  username: string;
  password: string;
  institution: string;
  region: string;
  role: Role;
}

const REGISTERED_USERS_KEY = "kendali-padi.registered-users.v1";

const ROLES: { id: Role; label: string; short: string; description: string; icon: ReactNode }[] = [
  { id: "provinsi", label: "Dinas Pertanian Provinsi", short: "Provinsi", description: "Prioritas dan eskalasi", icon: <Building size={18} /> },
  { id: "kabkota", label: "Dinas Pertanian Kab/Kota", short: "Kab/Kota", description: "Validasi dan intervensi", icon: <Building2 size={18} /> },
  { id: "bpp", label: "Koordinator BPP", short: "Koordinator BPP", description: "Penugasan petugas", icon: <UsersRound size={18} /> },
  { id: "ppl", label: "PPL / PIC Lapangan", short: "PPL / PIC", description: "Verifikasi dan progres", icon: <UserCheck size={18} /> },
];

function readRegisteredUsers(): RegisteredUser[] {
  try {
    return JSON.parse(localStorage.getItem(REGISTERED_USERS_KEY) || "[]") as RegisteredUser[];
  } catch {
    return [];
  }
}

function BrandPanel() {
  return (
    <section className="auth-brand-panel">
      <div className="auth-brand-glow auth-brand-glow-one" />
      <div className="auth-brand-glow auth-brand-glow-two" />
      <div className="auth-brand-content">
        <div className="auth-agency-mark">
          <span>Dinas Pertanian Provinsi Jawa Timur</span>
        </div>


        <div className="auth-brand-copy">
          <div className="auth-product-name"><span>KENDALI</span> PADI</div>
          <div className="auth-brand-rule" />
          <span className="auth-eyebrow">Sistem Pendukung Keputusan</span>
          <h1>Kendalikan risikonya.<br /><em>Pastikan tindak lanjutnya.</em></h1>
          <p>Platform kolaborasi untuk memantau risiko produksi padi, memverifikasi kondisi lapangan, dan memastikan intervensi terselesaikan.</p>
        </div>

        <div className="auth-trust-list">
          <div><ShieldCheck size={18} /><span><strong>Berbasis risiko</strong><small>Prioritas dari prediksi dan data lapangan</small></span></div>
          <div><MapPinned size={18} /><span><strong>Terhubung lintas wilayah</strong><small>Provinsi, Kab/Kota, BPP, dan PPL</small></span></div>
          <div><BadgeCheck size={18} /><span><strong>Tindak lanjut terpantau</strong><small>Riwayat, bukti, progres, dan eskalasi</small></span></div>
        </div>
      </div>
      <div className="auth-brand-footer">KENDALI PADI · JAWA TIMUR · 2026</div>
    </section>
  );
}

function PasswordField({ value, onChange, label = "Kata sandi", autoComplete = "current-password" }: { value: string; onChange: (value: string) => void; label?: string; autoComplete?: string }) {
  const [visible, setVisible] = useState(false);
  return (
    <label className="auth-field">
      <span>{label}</span>
      <div className="auth-input-wrap">
        <LockKeyhole size={16} />
        <input required minLength={6} type={visible ? "text" : "password"} value={value} onChange={(e) => onChange(e.target.value)} autoComplete={autoComplete} placeholder="Minimal 6 karakter" />
        <button type="button" className="auth-password-toggle" onClick={() => setVisible((current) => !current)} aria-label={visible ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}>
          {visible ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
    </label>
  );
}

function RolePicker({ role, onChange, compact = false }: { role: Role; onChange: (role: Role) => void; compact?: boolean }) {
  return (
    <div className={`auth-role-grid${compact ? " auth-role-grid-compact" : ""}`}>
      {ROLES.map((item) => {
        const selected = item.id === role;
        return (
          <button key={item.id} type="button" className={`auth-role-option${selected ? " is-selected" : ""}`} onClick={() => onChange(item.id)}>
            <span className="auth-role-icon">{item.icon}</span>
            <span className="auth-role-text"><strong>{item.short}</strong>{!compact && <small>{item.description}</small>}</span>
            <span className="auth-role-check">{selected && <Check size={12} />}</span>
          </button>
        );
      })}
    </div>
  );
}

export function AuthenticationPage({ onLogin }: AuthenticationPageProps) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [role, setRole] = useState<Role>(() => {
    const saved = localStorage.getItem("kendali-padi.last-role");
    return ROLES.some((item) => item.id === saved) ? saved as Role : "kabkota";
  });
  const [username, setUsername] = useState(() => roleProfile[role].username);
  const [password, setPassword] = useState("password123");
  const [remember, setRemember] = useState(true);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [register, setRegister] = useState({ name: "", nip: "", username: "", institution: "", region: "", password: "", confirmPassword: "" });

  const passwordStrength = useMemo(() => {
    let score = 0;
    if (register.password.length >= 8) score++;
    if (/[A-Z]/.test(register.password) && /[a-z]/.test(register.password)) score++;
    if (/\d/.test(register.password)) score++;
    if (/[^A-Za-z0-9]/.test(register.password)) score++;
    return score;
  }, [register.password]);

  function changeMode(next: "login" | "register") {
    setMode(next);
    setError("");
    setNotice("");
  }

  function changeRole(nextRole: Role) {
    setRole(nextRole);
    if (mode === "login") {
      setUsername(roleProfile[nextRole].username);
      setPassword("password123");
    }
  }

  function submitLogin(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (!username.trim() || !password) {
      setError("Username dan kata sandi wajib diisi.");
      return;
    }
    const registered = readRegisteredUsers().find((user) => user.username.toLowerCase() === username.trim().toLowerCase());
    if (registered && (registered.password !== password || registered.role !== role)) {
      setError("Kata sandi atau peran akun tidak sesuai.");
      return;
    }
    if (remember) localStorage.setItem("kendali-padi.last-role", role);
    onLogin(role);
  }

  function updateRegister(name: keyof typeof register, value: string) {
    setRegister((current) => ({ ...current, [name]: value }));
  }

  function submitRegister(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (register.password !== register.confirmPassword) {
      setError("Konfirmasi kata sandi belum sama.");
      return;
    }
    if (passwordStrength < 2) {
      setError("Gunakan kata sandi yang lebih kuat: minimal 8 karakter dan sertakan angka atau kombinasi huruf besar-kecil.");
      return;
    }
    const users = readRegisteredUsers();
    if (users.some((user) => user.username.toLowerCase() === register.username.trim().toLowerCase())) {
      setError("Username sudah terdaftar.");
      return;
    }
    const user: RegisteredUser = {
      name: register.name.trim(),
      nip: register.nip.trim(),
      username: register.username.trim(),
      password: register.password,
      institution: register.institution.trim(),
      region: register.region.trim(),
      role,
    };
    try {
      localStorage.setItem(REGISTERED_USERS_KEY, JSON.stringify([...users, user]));
    } catch {
      setError("Akun tidak dapat disimpan. Periksa ruang penyimpanan perangkat.");
      return;
    }
    setUsername(user.username);
    setPassword("");
    setNotice("Pendaftaran berhasil. Silakan masuk menggunakan akun baru Anda.");
    setMode("login");
  }

  return (
    <main className="auth-shell">
      <BrandPanel />
      <section className="auth-form-panel">
        <div className={`auth-form-container${mode === "register" ? " is-register" : ""}`}>
          <div className="auth-mobile-logo"><img src="/logo-kendali-padi.png" alt="Kendali Padi" /></div>

          {mode === "login" ? (
            <>
              <div className="auth-heading">
                <span className="auth-kicker">Portal petugas</span>
                <h2>Selamat datang kembali</h2>
                <p>Masuk untuk melanjutkan pemantauan dan tindak lanjut wilayah.</p>
              </div>

              {notice && <div className="auth-alert auth-alert-success"><Check size={16} />{notice}</div>}
              {error && <div className="auth-alert auth-alert-error">{error}</div>}

              <form onSubmit={submitLogin} className="auth-form">
                <label className="auth-field">
                  <span>Username / NIP</span>
                  <div className="auth-input-wrap"><UserCheck size={16} /><input required value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" placeholder="Masukkan username atau NIP" /></div>
                </label>
                <PasswordField value={password} onChange={setPassword} />

                <div className="auth-form-options">
                  <label className="auth-checkbox"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} /><span>Ingat perangkat ini</span></label>
                  <button type="button" className="auth-link" onClick={() => setNotice("Hubungi administrator instansi untuk mengatur ulang kata sandi.")}>Lupa kata sandi?</button>
                </div>

                <div className="auth-role-section"><div className="auth-section-label"><span>Masuk sebagai</span><small>Akun demo terisi otomatis sesuai peran</small></div><RolePicker role={role} onChange={changeRole} compact /></div>

                <button type="submit" className="auth-primary-button"><span>Masuk ke dashboard</span><ArrowRight size={17} /></button>
              </form>

              <div className="auth-switch-copy">Belum memiliki akun? <button type="button" onClick={() => changeMode("register")}>Daftar akun petugas</button></div>
              <div className="auth-security-note"><ShieldCheck size={14} /><span>Akses sistem dicatat sesuai akun dan kewenangan pengguna.</span></div>
            </>
          ) : (
            <>
              <button type="button" className="auth-back-button" onClick={() => changeMode("login")}><ChevronLeft size={16} />Kembali ke halaman masuk</button>
              <div className="auth-heading auth-heading-register">
                <span className="auth-kicker">Registrasi petugas</span>
                <h2>Buat akun Kendali Padi</h2>
                <p>Lengkapi identitas kedinasan untuk mengajukan akun petugas.</p>
              </div>
              {error && <div className="auth-alert auth-alert-error">{error}</div>}

              <form onSubmit={submitRegister} className="auth-form auth-register-form">
                <div className="auth-field-grid">
                  <label className="auth-field"><span>Nama lengkap</span><input required value={register.name} onChange={(e) => updateRegister("name", e.target.value)} placeholder="Nama beserta gelar" /></label>
                  <label className="auth-field"><span>NIP / ID petugas</span><input required value={register.nip} onChange={(e) => updateRegister("nip", e.target.value)} placeholder="Nomor identitas petugas" /></label>
                </div>
                <div className="auth-field-grid">
                  <label className="auth-field"><span>Instansi / unit kerja</span><input required value={register.institution} onChange={(e) => updateRegister("institution", e.target.value)} placeholder="Contoh: Dinas Pertanian" /></label>
                  <label className="auth-field"><span>Wilayah kerja</span><input required value={register.region} onChange={(e) => updateRegister("region", e.target.value)} placeholder="Kabupaten / kecamatan" /></label>
                </div>
                <label className="auth-field"><span>Username</span><input required minLength={4} value={register.username} onChange={(e) => updateRegister("username", e.target.value)} autoComplete="username" placeholder="Buat username unik" /></label>
                <div className="auth-field-grid">
                  <PasswordField label="Kata sandi" value={register.password} onChange={(value) => updateRegister("password", value)} autoComplete="new-password" />
                  <PasswordField label="Konfirmasi kata sandi" value={register.confirmPassword} onChange={(value) => updateRegister("confirmPassword", value)} autoComplete="new-password" />
                </div>
                <div className="auth-strength"><span><i style={{ width: `${passwordStrength * 25}%` }} /></span><small>{passwordStrength <= 1 ? "Lemah" : passwordStrength === 2 ? "Cukup" : passwordStrength === 3 ? "Kuat" : "Sangat kuat"}</small></div>

                <div className="auth-role-section"><div className="auth-section-label"><span>Peran dan kewenangan</span><small>Memerlukan persetujuan administrator</small></div><RolePicker role={role} onChange={changeRole} /></div>

                <label className="auth-consent"><input required type="checkbox" /><span>Saya menyatakan data yang diisi benar dan menyetujui penggunaan data untuk operasional Kendali Padi.</span></label>
                <button type="submit" className="auth-primary-button"><span>Daftarkan akun</span><ArrowRight size={17} /></button>
              </form>
            </>
          )}
        </div>
        <footer className="auth-form-footer">© 2026 Dinas Pertanian Provinsi Jawa Timur <span>•</span> Kendali Padi v1.0</footer>
      </section>
    </main>
  );
}
