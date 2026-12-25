import Link from "next/link";

export default function Footer() {
  return (
    <footer className="no-print mt-auto border-t border-border bg-background">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-6 md:flex-row md:items-center md:justify-between">
        <p className="text-sm font-semibold tracking-tight">Viora</p>
        <div className="flex flex-wrap gap-5 text-sm text-muted-foreground">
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
