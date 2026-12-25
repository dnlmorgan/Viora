"use client";

import React, { useContext, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Header from "./_components/Header";
import Footer from "./_components/Footer";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useUser } from "@clerk/nextjs";
import { UserDetailContext } from "@/context/UserDetailContext";

function Provider({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const createUser = useMutation(api.user.CreateNewUser);
  const [userDetails, setUserDetails] = useState<any>();
  const { user } = useUser();
  const pathname = usePathname();
  const hideFooter =
    pathname.startsWith("/create-new-trip") ||
    pathname.startsWith("/sign-in") ||
    pathname.startsWith("/sign-up");

  useEffect(() => {
    const email = user?.primaryEmailAddress?.emailAddress ?? user?.emailAddresses?.[0]?.emailAddress;
    if (!email) return;

    const name = user?.fullName ?? `${user?.firstName ?? ""} ${user?.lastName ?? ""}`.trim();
    const imageUrl = user?.imageUrl ?? "";

    const saveUser = async () => {
      const result = await createUser({
        email,
        imageUrl,
        name,
        clerkUserId: user?.id,
      });
      setUserDetails(result);
    };

    void saveUser();
  }, [user, createUser]);

  return (
    <UserDetailContext.Provider value={{ userDetails, setUserDetails }}>
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1">{children}</main>
        {!hideFooter && <Footer />}
      </div>
    </UserDetailContext.Provider>
  );
}

export default Provider;

export const useUserDetails = () => {
  return useContext(UserDetailContext);
};
