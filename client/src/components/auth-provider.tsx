"use client";

import { userAuthStore } from "@/store/authStore";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { Loader } from "./Loader";

const publicRoutes = ["/sign-in", "/sign-up"];

export default function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated, isLoading, userProfile } = userAuthStore();
  const pathname = usePathname();
  const router = useRouter();

  // fetch user silently
  useEffect(() => {
    if (!publicRoutes.includes(pathname)) {
      userProfile();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  // redirect logic
  useEffect(() => {
    if (isLoading) return;

    const isPublic = publicRoutes.includes(pathname);

    if (!isAuthenticated && !isPublic) {
      router.push("/sign-in");
    }

    if (isAuthenticated && isPublic) {
      router.push("/");
    }
  }, [isAuthenticated, isLoading, pathname, router]);

  if (isLoading) {
    return <Loader type="default" position="center" />;
  }

  return <>{children}</>;
}
