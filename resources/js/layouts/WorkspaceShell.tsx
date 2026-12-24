import { Link, router, usePage } from "@inertiajs/react";
import {
  CreditCard,
  House,
  List,
  MoonStars,
  Plus,
  SidebarSimple,
  SignOut,
  Sun,
  X,
} from "@phosphor-icons/react";
import { useEffect, useState, type ReactNode } from "react";
import {
  PageSkeleton,
  resolveSkeletonVariant,
  useInertiaLoading,
} from "@/components/ui/PageSkeleton";
import { getEditorialSwatch } from "@/lib/editorial-palette";
import "./workspace-shell.css";

export interface WalletSummary {
  plan_id: string;
  plan_label: string;
  monthly_quota: number;
  monthly_used: number;
  payg_credits: number;
}

export interface SidebarClassroom {
  id: number;
  name: string;
  academic_term?: string | null;
  is_archived: boolean;
  assignment_count?: number;
}

interface WorkspaceShellProps {
  breadcrumb: string;
  educatorName: string;
  educatorEmail: string;
  wallet: WalletSummary;
  classrooms?: SidebarClassroom[];
  activeClassroomId?: number | null;
  exportUrl?: string;
  defaultCollapsed?: boolean;
  rightActions?: ReactNode;
  children: ReactNode;
}

const SIDEBAR_STORAGE_KEY = "evaliene:sidebar-collapsed";
const THEME_STORAGE_KEY = "evaliene:workspace-theme";

export type WorkspaceTheme = "daylight" | "cosmic";

export function EvalieneBrandMark({ size = 26 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <rect width="28" height="28" rx="7" fill="#111110" />
      <path
        d="M8.5 9.5H19.5M8.5 14H16M8.5 18.5H19.5"
        stroke="#ffffff"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function WorkspaceShell({
  breadcrumb,
  educatorName,
  educatorEmail,
  wallet,
  classrooms = [],
  activeClassroomId = null,
  defaultCollapsed = false,
  rightActions,
  children,
}: WorkspaceShellProps) {
  const { url } = usePage();
  const pathname = url.split("?")[0] ?? "";
  const { loading: isNavigating, targetPath } = useInertiaLoading();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [theme, setTheme] = useState<WorkspaceTheme>(() => {
    if (typeof window === "undefined") return "daylight";
    return window.localStorage.getItem(THEME_STORAGE_KEY) === "cosmic" ? "cosmic" : "daylight";
  });
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    if (defaultCollapsed) return true;
    if (typeof window === "undefined") return false;
    return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === "1";
  });

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "b") {
        event.preventDefault();
        setCollapsed((prev) => {
          const next = !prev;
          window.localStorage.setItem(SIDEBAR_STORAGE_KEY, next ? "1" : "0");
          return next;
        });
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  function toggleTheme() {
    setTheme((prev) => {
      const next: WorkspaceTheme = prev === "daylight" ? "cosmic" : "daylight";
      if (typeof window !== "undefined") {
        window.localStorage.setItem(THEME_STORAGE_KEY, next);
      }
      return next;
    });
  }

  function toggleCollapsed() {
    setCollapsed((prev) => {
      const next = !prev;
      if (typeof window !== "undefined") {
        window.localStorage.setItem(SIDEBAR_STORAGE_KEY, next ? "1" : "0");
      }
      return next;
    });
  }

  const remainingMonthly = Math.max(0, wallet.monthly_quota - wallet.monthly_used);
  const totalRemaining = remainingMonthly + wallet.payg_credits;
  const usedPct = Math.min(
    100,
    Math.round((wallet.monthly_used / Math.max(1, wallet.monthly_quota)) * 100),
  );
  const initial = (educatorName || educatorEmail || "E").charAt(0).toUpperCase();

  const navItems = [
    {
      href: "/dosen",
      label: "Ringkasan",
      active: pathname === "/dosen" || pathname.startsWith("/dosen/validasi"),
      icon: House,
    },
    {
      href: "/dosen/buat-tugas",
      label: "Buat Tugas",
      active: pathname === "/dosen/buat-tugas",
      icon: Plus,
    },
    {
      href: "/dosen/kuota",
      label: "Kuota & Paket",
      active: pathname === "/dosen/kuota",
      icon: CreditCard,
    },
  ];

  return (
    <div
      data-theme={theme}
      className={`evaliene-app ${collapsed ? "is-collapsed" : ""}`}
    >
      <div
        className={`evaliene-app-backdrop ${mobileOpen ? "open" : ""}`}
        onClick={() => setMobileOpen(false)}
        aria-hidden="true"
      />

      <aside className={`evaliene-app-sidebar ${mobileOpen ? "open" : ""}`}>
        <div className="evaliene-app-sidebar-top">
          <Link
            href="/dosen"
            className="evaliene-app-brand"
            aria-label="Evaliene Workspace"
            title="Evaliene"
          >
            <EvalieneBrandMark size={26} />
            <span className="evaliene-app-brand-text">Evaliene</span>
          </Link>

          <button
            type="button"
            onClick={toggleCollapsed}
            className="evaliene-app-collapse-btn"
            aria-label={collapsed ? "Perluas sidebar" : "Ciutkan sidebar"}
            title={collapsed ? "Perluas sidebar (⌘B)" : "Ciutkan sidebar (⌘B)"}
          >
            <SidebarSimple size={16} weight="regular" />
          </button>
        </div>

        <nav className="evaliene-app-nav" aria-label="Navigasi Workspace">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isRingkasan = item.href === "/dosen";
            const active = isRingkasan ? item.active && activeClassroomId === null : item.active;
            return (
              <Link
                key={item.href}
                href={item.href}
                title={collapsed ? item.label : undefined}
                className={`evaliene-app-nav-item ${active ? "active" : ""}`}
                onClick={() => setMobileOpen(false)}
              >
                <Icon size={17} weight={active ? "fill" : "regular"} />
                <span className="evaliene-app-nav-text">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {classrooms.length > 0 && (
          <div className="evaliene-app-nav-text mt-5">
            <div className="evaliene-app-nav-label">Kelas</div>
            <nav className="evaliene-app-nav" aria-label="Daftar Kelas">
              {classrooms.map((cls) => {
                const isActive = activeClassroomId === cls.id;
                const swatch = getEditorialSwatch(cls.id);
                return (
                  <Link
                    key={cls.id}
                    href={`/dosen?kelas=${cls.id}`}
                    className={`evaliene-app-nav-item ${isActive ? "active" : ""}`}
                    onClick={() => setMobileOpen(false)}
                  >
                    <span
                      aria-hidden="true"
                      className={`h-2.5 w-2.5 shrink-0 rounded-full ${swatch.dot}`}
                    />
                    <span className="truncate">{cls.name}</span>
                    {cls.is_archived ? (
                      <span className="evaliene-app-nav-badge">arsip</span>
                    ) : cls.assignment_count !== undefined ? (
                      <span className="evaliene-app-nav-badge tabular-nums">
                        {cls.assignment_count}
                      </span>
                    ) : null}
                  </Link>
                );
              })}
            </nav>
          </div>
        )}

        <div className="evaliene-app-sidebar-bottom">
          <Link
            href="/dosen/kuota"
            className="evaliene-app-quota"
            title={`Sisa ${totalRemaining} kuota koreksi (${wallet.plan_label})`}
            onClick={() => setMobileOpen(false)}
          >
            <div className="evaliene-app-quota-top">
              <span>Kuota</span>
              <span className="evaliene-app-quota-tier">{wallet.plan_id}</span>
            </div>
            <div className="evaliene-app-quota-nums tabular-nums">
              <span>
                {remainingMonthly}/{wallet.monthly_quota}
              </span>
              {wallet.payg_credits > 0 && <span>+{wallet.payg_credits}</span>}
            </div>
            <div className="evaliene-app-quota-track">
              <div
                className="evaliene-app-quota-fill"
                style={{
                  width: `${usedPct}%`,
                  backgroundColor:
                    usedPct >= 90 ? "#BD5D43" : usedPct >= 70 ? "#C78A19" : "#4A7D54",
                }}
              />
            </div>
          </Link>

          <div className="evaliene-app-profile">
            <span
              className="evaliene-app-profile-avatar"
              aria-hidden="true"
              title={`${educatorName} (${educatorEmail})`}
            >
              {initial}
            </span>
            <div className="evaliene-app-profile-meta">
              <b>{educatorName}</b>
              <small>{educatorEmail}</small>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={toggleTheme}
                className="evaliene-app-profile-icon-btn"
                aria-label={theme === "cosmic" ? "Tema Daylight Editorial" : "Tema Cosmic Kurzgesagt"}
                title={theme === "cosmic" ? "Ganti ke Daylight Editorial" : "Ganti ke Cosmic Dark"}
              >
                {theme === "cosmic" ? (
                  <Sun size={15} weight="regular" />
                ) : (
                  <MoonStars size={15} weight="regular" />
                )}
              </button>
              <button
                type="button"
                onClick={() => router.post("/keluar")}
                className="evaliene-app-profile-icon-btn"
                aria-label="Keluar"
                title="Keluar"
              >
                <SignOut size={15} weight="regular" />
              </button>
            </div>
          </div>
        </div>
      </aside>

      <div className="evaliene-app-main">
        <header className="evaliene-app-toolbar">
          <div className="evaliene-app-toolbar-left">
            <button
              type="button"
              className="evaliene-app-mobile-menu"
              aria-label={mobileOpen ? "Tutup menu" : "Buka menu"}
              onClick={() => setMobileOpen((v) => !v)}
            >
              {mobileOpen ? <X size={18} /> : <List size={18} />}
            </button>
            <button
              type="button"
              className="evaliene-app-desktop-expand"
              aria-label={collapsed ? "Perluas sidebar" : "Ciutkan sidebar"}
              title="Toggle sidebar (⌘B)"
              onClick={toggleCollapsed}
            >
              <SidebarSimple size={17} weight="regular" />
            </button>
            <div className="evaliene-app-breadcrumb">
              <strong>{breadcrumb}</strong>
            </div>
          </div>

          <div className="evaliene-app-toolbar-actions">
            {rightActions ?? (
              <Link href="/dosen/buat-tugas" className="evaliene-app-btn primary">
                <Plus size={14} weight="bold" />
                <span>Buat Tugas</span>
              </Link>
            )}
          </div>
        </header>

        <main className="evaliene-app-content">
          {isNavigating ? (
            <PageSkeleton variant={resolveSkeletonVariant(targetPath || pathname)} />
          ) : (
            children
          )}
        </main>
      </div>
    </div>
  );
}
