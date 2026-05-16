import { type ReactNode } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/lib/auth-context";

interface ProtectedRouteProps {
  children: ReactNode;
  roles?: string[];
}

export default function ProtectedRoute({ children, roles }: ProtectedRouteProps) {
  const { user, isLoading } = useAuth();
  const [, navigate] = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-muted-foreground">در حال بارگذاری...</div>
      </div>
    );
  }

  if (!user) {
    navigate("/login");
    return null;
  }

  if (roles && !roles.includes(user.role)) {
    navigate("/");
    return null;
  }

  return <>{children}</>;
}
