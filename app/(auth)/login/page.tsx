import Link from "next/link";
import { signIn } from "../actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; message?: string; next?: string }>;
}) {
  const sp = await searchParams;

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Welcome back</CardTitle>
          <CardDescription>Sign in to manage your roofing site and leads.</CardDescription>
        </CardHeader>
        <CardContent>
          {sp.message ? (
            <p className="mb-4 rounded-md bg-green-50 p-3 text-sm text-green-700">{sp.message}</p>
          ) : null}
          {sp.error ? (
            <p className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-700">{sp.error}</p>
          ) : null}
          <form action={signIn} className="space-y-4">
            <input type="hidden" name="next" value={sp.next ?? "/dashboard"} />
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" required autoComplete="email" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" name="password" type="password" required autoComplete="current-password" />
            </div>
            <Button type="submit" size="lg" className="w-full">
              Sign in
            </Button>
          </form>
          <p className="mt-4 text-center text-sm text-muted-foreground">
            No account?{" "}
            <Link href="/signup" className="font-medium text-primary underline">
              Create one
            </Link>
          </p>
        </CardContent>
      </Card>
    </main>
  );
}
