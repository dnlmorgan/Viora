"use client";

import Image from "next/image";
import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SignInButton, SignUpButton, UserButton, useUser } from "@clerk/nextjs";
import { cn } from "@/lib/utils";

const menuOptions = [
  { name: "Home", path: "/" },
  { name: "Pricing", path: "/pricing" },
  { name: "Contact", path: "/contact" },
];

function Header() {
  const { isSignedIn, isLoaded } = useUser();
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  const navLinks = (
    <>
      {menuOptions.map((menu) => (
        <Link key={menu.path} href={menu.path} onClick={() => setOpen(false)}>
          <span
            className={cn(
              "text-sm font-medium transition-colors",
              pathname === menu.path
                ? "text-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {menu.name}
          </span>
        </Link>
      ))}
      {isSignedIn && (
        <Link href="/my-trips" onClick={() => setOpen(false)}>
          <span
            className={cn(
              "text-sm font-medium transition-colors",
              pathname.startsWith("/my-trips") || pathname.startsWith("/view-trip")
                ? "text-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            My Trips
          </span>
        </Link>
      )}
    </>
  );

  return (
    <header className="no-print sticky top-0 z-40 border-b border-border/70 bg-background/95 backdrop-blur-xl">
      <div className="relative mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2.5 transition-opacity hover:opacity-90">
          <Image src="/logo.svg" alt="Viora logo" width={32} height={32} className="object-contain" priority />
          <span className="text-lg font-semibold tracking-tight">Viora</span>
        </Link>

        <nav className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-7 md:flex">{navLinks}</nav>

        <div className="flex items-center gap-2">
          {!isLoaded ? (
            <div className="h-10 w-24 animate-pulse rounded-lg bg-muted" />
          ) : isSignedIn ? (
            <>
              <Link href="/create-new-trip" className="hidden sm:block">
                <Button>New trip</Button>
              </Link>
              <UserButton />
            </>
          ) : (
            <>
              <SignInButton mode="modal">
                <Button variant="ghost" className="hidden sm:inline-flex">
                  Sign In
                </Button>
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
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 pb-4 md:hidden">
          {navLinks}
          {isSignedIn && (
            <Link href="/create-new-trip" onClick={() => setOpen(false)}>
              <Button className="w-full">New trip</Button>
            </Link>
          )}
        </div>
      )}
    </header>
  );
}

export default Header;
