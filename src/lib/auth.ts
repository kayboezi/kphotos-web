import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: "jwt" },
  pages: { signIn: "/admin/login" },
  providers: [
    Credentials({
      credentials: {
        email: {},
        password: {},
      },
      authorize: async (credentials) => {
        const email = credentials?.email;
        const password = credentials?.password;
        if (typeof email !== "string" || typeof password !== "string") {
          return null;
        }
        if (email !== process.env.ADMIN_EMAIL) {
          return null;
        }
        const valid = await bcrypt.compare(
          password,
          process.env.ADMIN_PASSWORD_HASH!,
        );
        if (!valid) {
          return null;
        }
        return { id: "admin", email };
      },
    }),
  ],
});
