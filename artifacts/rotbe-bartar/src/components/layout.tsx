import { type ReactNode } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface LayoutProps {
  children: ReactNode;
  title?: string;
}

export default function Layout({ children, title }: LayoutProps) {
  const { user, logout } = useAuth();
  const [, navigate] = useLocation();

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      <header className="bg-card border-b border-border sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <button
              onClick={() => navigate("/")}
              className="text-xl font-bold text-primary"
            >
              رتبه برتر
            </button>
            {user && (
              <nav className="flex items-center gap-1">
                {(user.role === "referrer" || user.role === "admin") && (
                  <Button variant="ghost" size="sm" onClick={() => navigate("/dashboard")}>
                    داشبورد
                  </Button>
                )}
                {user.role === "admin" && (
                  <Button variant="ghost" size="sm" onClick={() => navigate("/admin")}>
                    مدیریت
                  </Button>
                )}
                <Button variant="ghost" size="sm" onClick={() => navigate("/studio")}>
                  استودیو
                </Button>
              </nav>
            )}
          </div>
          <div className="flex items-center gap-3">
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm">
                    {user.name || user.phone}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={logout}>خروج</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" onClick={() => navigate("/login")}>
                  ورود
                </Button>
                <Button size="sm" onClick={() => navigate("/register")}>
                  ثبت‌نام
                </Button>
              </div>
            )}
          </div>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-4 py-8">
        {title && <h1 className="text-2xl font-bold mb-6">{title}</h1>}
        {children}
      </main>
    </div>
  );
}
