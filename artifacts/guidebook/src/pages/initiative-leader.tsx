import { useEffect } from "react";
import { useLocation } from "wouter";

export default function InitiativeLeaderPage() {
  const [, navigate] = useLocation();
  useEffect(() => {
    navigate("/guidebook", { replace: true });
  }, []);
  return null;
}
