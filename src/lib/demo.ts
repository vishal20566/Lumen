
import { jsonError } from "@/lib/errors";

type DemoUser = {
    email?: string | null;
};

export function isDemoUser(user: DemoUser): boolean {
    const demoEmail = process.env.DEMO_USER_EMAIL?.trim().toLowerCase();

    // If no demo account is configured, no user is treated as a demo user.
    if (!demoEmail) {
        return false;
    }

    return user.email?.trim().toLowerCase() === demoEmail;
}

export function rejectDemoMutation(user: DemoUser) {
    if (isDemoUser(user)) {
        return jsonError("Demo account is read-only.", 403);
    }

    return null;
}
