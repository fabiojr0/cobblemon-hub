import {
  AppSidebar,
  MobileBottomNav,
  MobileTopBar,
} from "@/components/layout/app-sidebar";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-screen">
      <AppSidebar />
      <div className="flex-1 flex flex-col min-w-0 relative z-10">
        <MobileTopBar />
        <main className="flex-1 w-full px-4 sm:px-6 md:px-10 py-6 md:py-10 pb-28 md:pb-12 max-w-7xl mx-auto">
          {children}
        </main>
      </div>
      <MobileBottomNav />
    </div>
  );
}
