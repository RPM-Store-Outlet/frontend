"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";

// Sends visitors who aren't logged in to /login, then back here afterwards.
export default function RequireAuth({ children }) {
  const { isLoaded, isLoggedIn } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (isLoaded && !isLoggedIn) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [isLoaded, isLoggedIn, pathname, router]);

  if (!isLoaded || !isLoggedIn) {
    return <div className="container-page py-24 text-center text-white/50">Loading…</div>;
  }
  return children;
}
