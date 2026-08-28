import Link from "next/link";
import { auth, signOut } from "@/lib/auth";

const SECTIONS = [
  { href: "/admin/locations", label: "Orte & Besuche" },
  { href: "/admin/trips", label: "Trips" },
  { href: "/admin/aircraft-types", label: "Flugzeugtypen" },
  { href: "/admin/airlines", label: "Airlines" },
  { href: "/admin/settings", label: "Einstellungen" },
];

export default async function AdminDashboardPage() {
  const session = await auth();

  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col gap-6 px-4 py-10">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Admin-Dashboard</h1>
        <form
          action={async () => {
            "use server";
            await signOut({ redirectTo: "/admin/login" });
          }}
        >
          <button type="submit" className="rounded border px-3 py-1.5 text-sm">
            Abmelden
          </button>
        </form>
      </div>
      <p className="text-sm text-gray-500">
        Eingeloggt als {session?.user?.email}
      </p>
      <div className="grid grid-cols-2 gap-3">
        {SECTIONS.map((section) => (
          <Link
            key={section.href}
            href={section.href}
            className="rounded border px-4 py-3 hover:bg-gray-50"
          >
            {section.label}
          </Link>
        ))}
      </div>
    </main>
  );
}
