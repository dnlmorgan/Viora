import Link from "next/link";

export default function Footer() {
  return (
    <footer className="no-print mt-auto border-t border-border/50 bg-card/40">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 md:grid-cols-[1.4fr_1fr]">
        <div>
          <p className="font-heading text-2xl font-semibold">Viora</p>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
            An AI travel companion for itineraries, hotels, maps, and day-by-day plans you can actually use.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3 text-sm text-muted-foreground">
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
