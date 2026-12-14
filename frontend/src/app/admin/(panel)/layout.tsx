import { AdminShell } from "@/components/layout/admin-shell";
import { SessionProvider } from "@/components/providers/session-provider";

export default function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider
      userEndpoint="/admin/auth/user"
      logoutEndpoint="/admin/auth/logout"
      loginPath="/admin/login"
    >
      <AdminShell>{children}</AdminShell>
    </SessionProvider>
  );
}
