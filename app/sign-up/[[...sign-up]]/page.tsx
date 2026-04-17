import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-surface px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-navy/10 bg-white p-6 shadow-card sm:p-8">
        <p className="mb-6 text-center font-display text-2xl font-semibold text-navy">
          Start with <span className="text-gold">GetFamous.ai</span>
        </p>
        <SignUp
          appearance={{
            elements: {
              formButtonPrimary: "bg-gold hover:bg-gold/90 text-navy text-sm font-semibold",
              card: "shadow-none",
              headerTitle: "text-navy",
              headerSubtitle: "text-muted",
            },
          }}
        />
      </div>
    </div>
  );
}
