"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "./api";
import { clearAuthStorage, getPortalRouteForRole, getStoredUser, storeAuthPayload } from "./auth";

export function useAuthGuard(options = {}) {
  const { requiredRoles = [] } = options;
  const router = useRouter();
  const [user, setUser] = useState(() => getStoredUser());
  const [loading, setLoading] = useState(true);
  const rolesKey = useMemo(() => requiredRoles.join(","), [requiredRoles]);

  useEffect(() => {
    let isActive = true;

    const loadUser = async () => {
      try {
        const response = await apiRequest("/auth/me");
        if (!isActive) return;

        const nextUser = response?.user || null;
        setUser(nextUser);
        if (nextUser) {
          storeAuthPayload({ user: nextUser });
        }

        if (requiredRoles.length && nextUser && !requiredRoles.includes(nextUser.role)) {
          router.replace(getPortalRouteForRole(nextUser.role));
        }
      } catch (error) {
        if (!isActive) return;
        if (error?.status === 401) {
          clearAuthStorage();
          router.replace("/login");
        }
      } finally {
        if (isActive) setLoading(false);
      }
    };

    loadUser();

    return () => {
      isActive = false;
    };
  }, [router, rolesKey]);

  return { user, loading };
}
