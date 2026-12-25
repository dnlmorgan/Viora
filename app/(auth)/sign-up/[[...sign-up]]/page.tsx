import { SignUp } from "@clerk/nextjs";

export default function Page() {
  return (
    <div className="flex min-h-[calc(100vh-5rem)] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Get started</p>
          <p className="mt-2 text-muted-foreground">Save itineraries and come back to them anytime.</p>
        </div>
        <div className="flex justify-center">
          <SignUp
            appearance={{
              elements: {
                headerTitle: "hidden",
                headerSubtitle: "hidden",
                card: "shadow-none border border-border",
              },
            }}
          />
        </div>
      </div>
    </div>
  );
}
