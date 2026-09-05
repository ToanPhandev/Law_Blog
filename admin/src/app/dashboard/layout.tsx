import { auth } from "@/auth";
import ClientLayout from "./ClientLayout";
import { redirect } from "next/navigation";
import SessionGuard from "./SessionGuard";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user?.email) {
    redirect("/");
  }
  
  const role = (session.user as any)?.role;

  return (
    <>
      <SessionGuard />
      <ClientLayout role={role}>
        {children}
      </ClientLayout>
    </>
  );
}
