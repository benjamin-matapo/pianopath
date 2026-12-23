import { AppNavigation } from "@/components/layout/AppNavigation";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return <AppNavigation>{children}</AppNavigation>;
}
