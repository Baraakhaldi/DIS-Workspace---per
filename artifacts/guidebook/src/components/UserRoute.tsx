import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { getUserSession } from "@/pages/sign-in-up";
import { isAdminAuthenticated } from "@/pages/admin-login";

interface UserRouteProps {
  children: React.ReactNode;
}

export function UserRoute({ children }: UserRouteProps) {
  const [location, setLocation] = useLocation();
  const [authenticated, setAuthenticated] = useState(() => {
    const s = getUserSession();
    return !!s?.id || isAdminAuthenticated();
  });

  useEffect(() => {
    if (!authenticated) {
      setLocation(`/sign-in?returnTo=${encodeURIComponent(location)}`);
    }
  }, [authenticated]);

  useEffect(() => {
    const onStorage = () => {
      const s = getUserSession();
      setAuthenticated(!!s?.id || isAdminAuthenticated());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  if (!authenticated) return null;

  return <>{children}</>;
}
