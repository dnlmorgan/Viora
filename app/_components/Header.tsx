"use client";

import Image from "next/image";
import React, { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SignInButton, SignUpButton, UserButton, useUser } from "@clerk/nextjs";

const menuOptions = [
  { name: "Home", path: "/" },
  { name: "Pricing", path: "/pricing" },
  { name: "Contact", path: "/contact" },
];

function Header() {
  const { isSignedIn, isLoaded } = useUser();
  const [open, setOpen] = useState(false);

  const navLinks = (
    <>
      {menuOptions.map((menu) => (
        <Link key={menu.path} href={menu.path} onClick={() => setOpen(false)}>
          <span className="text-base font-medium text-muted-foreground transition-all hover:text-foreground">
            {menu.name}
          </span>
        </Link>
      ))}
      {isSignedIn && (
        <Link href="/my-trips" onClick={() => setOpen(false)}>
          <span className="text-base font-medium text-muted-foreground transition-all hover:text-foreground">
            My Trips
          </span>
        </Link>
      )}
    </>
  );

  return (
    <header className="no-print border-b border-border/40">
      <div className="mx-auto flex max-w-7xl items-center justify-between p-4">
        <Link href="/" className="flex items-center gap-2 transition-opacity hover:opacity-90">
          <Image src="/logo.svg" alt="Viora logo" width={42} height={42} className="object-contain" priority />
          <h2 className="text-2xl font-bold tracking-tight">Viora</h2>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">{navLinks}</nav>

        <div className="flex items-center gap-3">
          {!isLoaded ? (
            <div className="h-9 w-20 animate-pulse rounded-md bg-muted" />
          ) : isSignedIn ? (
            <>
              <Link href="/create-new-trip" className="hidden sm:block">
                <Button>Create New Trip</Button>
              </Link>
              <UserButton />
            </>
          ) : (
            <>
              <SignInButton mode="modal">
                <Button variant="ghost">Sign In</Button>
              </SignInButton>
              <SignUpButton mode="modal">
                <Button>Get Started</Button>
              </SignUpButton>
            </>
          )}
          <button
            type="button"
            className="rounded-lg p-2 md:hidden"
            onClick={() => setOpen((value) => !value)}
            aria-label="Toggle menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 pb-4 md:hidden">
          {navLinks}
          {isSignedIn && (
            <Link href="/create-new-trip" onClick={() => setOpen(false)}>
              <Button className="w-full">Create New Trip</Button>
            </Link>
          )}
        </div>
      )}
    </header>
  );
}

export default Header;
