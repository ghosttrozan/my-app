import type { NextAuthConfig } from "next-auth";

const protectedRoutes = [
  "/dashboard",
  "/customers",
  "/products",
  "/billing",
  "/invoices",
  "/reports",
  "/settings",
];

const authRoutes = ["/login", "/signup", "/forgot-password"];

export const authConfig = {
  pages: {
    signIn: "/login",
  },
  providers: [],
  session: { strategy: "jwt" },
  callbacks: {
    authorized({ auth, request }) {
      const { nextUrl } = request;
      const isLoggedIn = !!auth?.user;
      const pathname = nextUrl.pathname;

      const isProtected = protectedRoutes.some(
        (r) => pathname === r || pathname.startsWith(`${r}/`)
      );
      const isAuthRoute = authRoutes.some((r) => pathname.startsWith(r));

      if (isProtected && !isLoggedIn) {
        return false;
      }

      if (isAuthRoute && isLoggedIn) {
        return Response.redirect(new URL("/dashboard", nextUrl));
      }

      if (pathname === "/") {
        return Response.redirect(
          new URL(isLoggedIn ? "/dashboard" : "/login", nextUrl)
        );
      }

      return true;
    },
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.businessName = (user as { businessName?: string }).businessName;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.businessName = token.businessName as string;
      }
      return session;
    },
  },
  secret: process.env.AUTH_SECRET,
} satisfies NextAuthConfig;
