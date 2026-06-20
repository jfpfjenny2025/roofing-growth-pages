import Link from "next/link";
import { Button } from "@/components/ui/button";

// Platform landing (your SaaS). The roofer-facing tenant sites live at /s/[subdomain].
export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center gap-8 px-6 text-center">
      <span className="rounded-full bg-secondary/10 px-4 py-1 text-sm font-semibold text-secondary">
        For roofing contractors
      </span>
      <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
        Professional roofing websites that turn clicks into{" "}
        <span className="text-primary">booked estimates</span>.
      </h1>
      <p className="max-w-xl text-lg text-muted-foreground">
        Set up your site in minutes — logo, services, service areas and a lead form that
        notifies you instantly. No tech skills needed.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button asChild size="lg">
          <Link href="/signup">Start free</Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link href="/login">Sign in</Link>
        </Button>
      </div>
      <p className="text-sm text-muted-foreground">
        See a live demo site:{" "}
        <Link href="/s/demo" className="font-medium text-primary underline">
          Apex Roofing Co
        </Link>
      </p>
    </main>
  );
}
