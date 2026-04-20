import { useEffect } from "react";
import { useLocation } from "wouter";
import { getUserSession } from "@/pages/sign-in-up";

interface UserRouteProps {
  children: React.ReactNode;
}

export function UserRoute({ children }: UserRouteProps) {
  const [location, setLocation] = useLocation();

  useEffect(() => {
    const session = getUserSession();
    if (!session?.id) {
      setLocation(`/sign-in?returnTo=${encodeURIComponent(location)}`);
    }
  }, []);

  const session = getUserSession();
  if (!session?.id) return null;

  return <>{children}</>;
}
