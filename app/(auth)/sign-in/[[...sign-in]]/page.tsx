import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  return (
    <div className="flex min-h-[calc(100vh-5rem)] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Welcome back</p>
          <p className="mt-2 text-muted-foreground">Continue planning your next trip.</p>
        </div>
        <div className="flex justify-center">
          <SignIn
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
