import { DashboardShell } from "@/components/layout/dashboard-shell";
import { SessionProvider } from "@/components/providers/session-provider";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider
      userEndpoint="/auth/user"
      logoutEndpoint="/auth/logout"
      loginPath="/login"
    >
      <DashboardShell>{children}</DashboardShell>
    </SessionProvider>
  );
}
