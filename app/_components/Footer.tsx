import Link from "next/link";

export default function Footer() {
  return (
    <footer className="no-print mt-auto border-t border-border/40 bg-background">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-lg font-semibold">Viora</p>
          <p className="text-sm text-muted-foreground">
            Plan smarter. Travel better. Anywhere, effortlessly.
          </p>
        </div>
        <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
          <Link href="/" className="hover:text-foreground">
            Home
          </Link>
          <Link href="/pricing" className="hover:text-foreground">
            Pricing
          </Link>
          <Link href="/contact" className="hover:text-foreground">
            Contact
          </Link>
          <Link href="/my-trips" className="hover:text-foreground">
            My Trips
          </Link>
        </div>
      </div>
    </footer>
  );
}
