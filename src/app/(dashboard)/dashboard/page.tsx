/**
 * @fileoverview Protected dashboard page.
 * Displays user session info and quick actions after authentication.
 * Protected by middleware — unauthenticated users are redirected to /login.
 *
 * @module app/(dashboard)/dashboard/page
 */

import { auth, signOut } from "@/auth";
import { redirect } from "next/navigation";
import Link from "next/link";

/**
 * Dashboard page component (server component).
 * Shows the authenticated user's info, quick action cards,
 * and a sign-out button. Redirects to /login if no session.
 *
 * @returns {Promise<JSX.Element>} Dashboard page with user info and actions
 */
export default async function DashboardPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {/* Welcome header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Dashboard</h1>
          <p className="mt-1 text-text-secondary">
            Welcome back, {session.user.name}!
          </p>
        </div>
        {session.user.image && (
          <img
            src={session.user.image}
            alt="Profile"
            className="h-10 w-10 rounded-full border border-border"
          />
        )}
      </div>

      {/* User info card */}
      <div className="mt-8 rounded-2xl border border-border bg-surface p-6">
        <h2 className="text-sm font-medium text-text-secondary">
          Account Info
        </h2>
        <p className="mt-2 text-sm text-text-primary">
          <span className="font-medium">Email:</span> {session.user.email}
        </p>
      </div>

      {/* Quick actions */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <Link
          href="/create"
          className="group rounded-2xl border border-border bg-surface p-6 transition-all hover:border-primary/40 hover:shadow-md"
        >
          <span className="text-3xl">🎨</span>
          <h3 className="mt-3 font-semibold text-text-primary">
            Create New Card
          </h3>
          <p className="mt-1 text-sm text-text-secondary">
            Generate a new AI-powered greeting card
          </p>
          <span className="mt-3 inline-flex text-sm font-medium text-primary opacity-0 transition-opacity group-hover:opacity-100">
            Start creating &rarr;
          </span>
        </Link>

        <div className="rounded-2xl border border-dashed border-border bg-muted/50 p-6">
          <span className="text-3xl">📋</span>
          <h3 className="mt-3 font-semibold text-text-primary">My Cards</h3>
          <p className="mt-1 text-sm text-text-secondary">
            Coming soon — view your card history
          </p>
        </div>
      </div>

      {/* Sign out */}
      <form
        action={async () => {
          "use server";
          await signOut({ redirectTo: "/" });
        }}
        className="mt-8"
      >
        <button
          type="submit"
          className="rounded-lg bg-error px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700 dark:hover:bg-red-500"
        >
          Sign Out
        </button>
      </form>
    </div>
  );
}
