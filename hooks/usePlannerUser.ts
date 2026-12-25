"use client";

import { useUser } from "@clerk/nextjs";

export function usePlannerUser() {
  const { user, isLoaded, isSignedIn } = useUser();
  const email =
    user?.primaryEmailAddress?.emailAddress ??
    user?.emailAddresses?.[0]?.emailAddress ??
    "";

  return {
    user,
    isLoaded,
    isSignedIn: Boolean(isSignedIn),
    email,
    clerkUserId: user?.id,
  };
}
