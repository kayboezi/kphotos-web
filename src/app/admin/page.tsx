import { auth, signOut } from "@/lib/auth";

export default async function AdminDashboardPage() {
  const session = await auth();

  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col gap-4 px-4 py-10">
      <h1 className="text-xl font-semibold">Admin-Dashboard</h1>
      <p>Eingeloggt als {session?.user?.email}</p>
      <form
        action={async () => {
          "use server";
          await signOut({ redirectTo: "/admin/login" });
        }}
      >
        <button type="submit" className="rounded border px-3 py-2">
          Abmelden
        </button>
      </form>
    </main>
  );
}
