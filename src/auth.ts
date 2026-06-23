import { PrismaAdapter } from "@auth/prisma-adapter";
import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";
import { NextResponse } from "next/server";

import { db } from "@/lib/db";
import {
  createAdminLoginUrl,
  isAdminEmail,
  isAdminSession,
} from "@/lib/auth/admin";
import { hasVerifiedGitHubAdminEmail } from "@/lib/auth/github";
import { getServerEnvironment } from "@/lib/env";

const environment = getServerEnvironment();

export const { auth, handlers, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(db),
  secret: environment.AUTH_SECRET,
  trustHost: environment.AUTH_TRUST_HOST,
  session: {
    strategy: "database",
  },
  providers: [
    GitHub({
      clientId: environment.AUTH_GITHUB_ID,
      clientSecret: environment.AUTH_GITHUB_SECRET,
      authorization: {
        params: {
          scope: "read:user user:email",
        },
      },
    }),
  ],
  pages: {
    signIn: "/login",
    error: "/login",
  },
  callbacks: {
    async signIn({ account, user }) {
      if (account?.provider !== "github") {
        return false;
      }

      const isAllowed = await hasVerifiedGitHubAdminEmail(
        account.access_token,
        environment.ADMIN_EMAIL,
      );

      if (!isAllowed) {
        return false;
      }

      user.email = environment.ADMIN_EMAIL;

      if ("emailVerified" in user) {
        try {
          await db.user.update({
            where: { id: user.id },
            data: { email: environment.ADMIN_EMAIL },
          });
        } catch {
          return false;
        }
      }

      return isAdminEmail(user.email, environment.ADMIN_EMAIL);
    },
    authorized({ auth: session, request }) {
      if (!request.nextUrl.pathname.startsWith("/admin")) {
        return true;
      }

      if (isAdminSession(session, environment.ADMIN_EMAIL)) {
        return true;
      }

      return NextResponse.redirect(
        createAdminLoginUrl(request.nextUrl, Boolean(session?.user)),
      );
    },
  },
});
