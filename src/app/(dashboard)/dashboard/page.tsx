/**
 * @fileoverview Protected dashboard page.
 * Displays user session info after successful authentication.
 * Protected by middleware — unauthenticated users are redirected to /login.
 *
 * @module app/(dashboard)/dashboard/page
 */

import { auth, signOut } from "@/auth";
import { redirect } from "next/navigation";

/**
 * Dashboard page component (server component).
 * Shows the authenticated user's name and email with a sign-out button.
 * Redirects to /login if no session is found.
 *
 * @returns {Promise<JSX.Element>} Dashboard page with user info
 */
export default async function DashboardPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-purple-50 to-indigo-100">
      <div className="w-full max-w-lg rounded-2xl bg-white p-8 shadow-xl">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-2 text-gray-600">
          Welcome back, {session.user.name}!
        </p>

        <div className="mt-6 rounded-lg bg-gray-50 p-4">
          <p className="text-sm text-gray-700">
            <span className="font-medium">Email:</span> {session.user.email}
          </p>
          {session.user.image && (
            <img
              src={session.user.image}
              alt="Profile"
              className="mt-3 h-12 w-12 rounded-full"
            />
          )}
        </div>

        <form
          action={async () => {
            "use server";
            await signOut({ redirectTo: "/" });
          }}
        >
          <button
            type="submit"
            className="mt-6 rounded-lg bg-red-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-600"
          >
            Sign Out
          </button>
        </form>
      </div>
    </div>
  );
}
