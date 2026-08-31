import { auth } from "@/auth";
import ClientLayout from "./ClientLayout";
import { redirect } from "next/navigation";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session) {
    redirect("/");
  }
  
  const role = (session.user as any)?.role;

  return (
    <ClientLayout role={role}>
      {children}
    </ClientLayout>
  );
}
