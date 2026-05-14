"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";

export default function Navbar({ role }: { role: "user" | "admin" | null }) {
  const pathname = usePathname();
  const router = useRouter();

  const links = [
    { href: "/dashboard", icon: "📋", label: "Dashboard" },
    { href: "/admin", icon: "🛡️", label: "Admin", adminOnly: true },
    { href: "/subscription", icon: "💎", label: "Plans" },
    { href: "/reports", icon: "📄", label: "Reports" },
    { href: "/settings", icon: "⚙️", label: "Settings" },
  ];

  const filteredLinks = links.filter((link) => {
    if (link.adminOnly && role !== "admin") return false;
    return true;
  });

  const handleLogout = async () => {
    try {
      await signOut(auth);
      router.push("/");
    } catch (err) {
      console.error("Logout error:", err);
    }
  };

  return (
    <aside
      className="fixed top-0 left-0 h-screen w-60 flex flex-col z-50 shrink-0"
      style={{ backgroundColor: "#29524A" }}
    >
      {/* Brand */}
      <div
        className="px-6 py-6"
        style={{ borderBottom: "1px solid rgba(255,255,255,0.1)" }}
      >
        <Link href="/" className="flex items-center gap-2.5">
          <span className="text-2xl">♻️</span>
          <span
            className="text-xl font-bold tracking-tight"
            style={{ color: "#E9BCB7" }}
          >
            CityFix
          </span>
        </Link>

        <p
          className="text-xs mt-1 pl-9"
          style={{ color: "rgba(255,255,255,0.38)" }}
        >
          Urban Waste Management
        </p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-5 space-y-0.5 overflow-y-auto">
        {filteredLinks.map(({ href, icon, label }) => {
          const isActive = pathname.startsWith(href);

          return (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-150"
              style={
                isActive
                  ? {
                      backgroundColor: "rgba(133,147,118,0.25)",
                      color: "#C5AFA0",
                    }
                  : { color: "rgba(255,255,255,0.58)" }
              }
              onMouseEnter={(e) => {
                if (!isActive) {
                  (e.currentTarget as HTMLElement).style.backgroundColor =
                    "rgba(255,255,255,0.07)";
                  (e.currentTarget as HTMLElement).style.color =
                    "rgba(255,255,255,0.9)";
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  (e.currentTarget as HTMLElement).style.backgroundColor =
                    "transparent";
                  (e.currentTarget as HTMLElement).style.color =
                    "rgba(255,255,255,0.58)";
                }
              }}
            >
              <span className="text-base w-5 text-center">{icon}</span>
              {label}

              {isActive && (
                <span
                  className="ml-auto w-1.5 h-1.5 rounded-full"
                  style={{ backgroundColor: "#E9BCB7" }}
                />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div
        className="px-6 py-4 flex flex-col gap-3"
        style={{ borderTop: "1px solid rgba(255,255,255,0.08)" }}
      >
        <button
          onClick={handleLogout}
          className="text-sm px-4 py-2 rounded-lg text-left transition"
          style={{
            backgroundColor: "rgba(255,255,255,0.08)",
            color: "white",
          }}
        >
          🚪 Logout
        </button>

        <p className="text-xs" style={{ color: "rgba(255,255,255,0.25)" }}>
          CityFix v1.0.0
        </p>
      </div>
    </aside>
  );
}
