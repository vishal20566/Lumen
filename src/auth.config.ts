
import type { NextAuthConfig } from "next-auth";

export default {
    trustHost: true,

    session: {
        strategy: "jwt",
        maxAge: 60 * 60 * 24 * 7,
    },

    pages: {
        signIn: "/login",
    },

    providers: [],

} satisfies NextAuthConfig;
