import { auth } from "@/auth";
import { DashboardView } from "@/components/DashboardView";
import { LandingPage } from "@/components/LandingPage";
import { Shell } from "@/components/Shell";

export default async function HomePage() {
  const session = await auth();
  if (!session?.user) {
    return <LandingPage />;
  }
  return (
    <Shell>
      <DashboardView />
    </Shell>
  );
}
