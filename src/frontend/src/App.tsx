import { Toaster } from "@/components/ui/sonner";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Bell, FileText, LayoutDashboard, PlusCircle } from "lucide-react";
import { useState } from "react";
import type { Invoice } from "./backend.d";
import Dashboard from "./pages/Dashboard";
import EditInvoice from "./pages/EditInvoice";
import NewInvoice from "./pages/NewInvoice";
import ViewInvoice from "./pages/ViewInvoice";

const queryClient = new QueryClient();

type Page = "dashboard" | "new-invoice" | "view-invoice" | "edit-invoice";

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppInner />
      <Toaster />
    </QueryClientProvider>
  );
}

function AppInner() {
  const [page, setPage] = useState<Page>("dashboard");
  const [viewingInvoice, setViewingInvoice] = useState<Invoice | null>(null);

  function handleViewInvoice(invoice: Invoice) {
    setViewingInvoice(invoice);
    setPage("view-invoice");
  }

  function handleBack() {
    setViewingInvoice(null);
    setPage("dashboard");
  }

  function handleEditInvoice() {
    setPage("edit-invoice");
  }

  function handleEditSuccess(updatedInvoice: Invoice) {
    setViewingInvoice(updatedInvoice);
    setPage("view-invoice");
  }

  function handleBackFromEdit() {
    setPage("view-invoice");
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navbar */}
      <header className="bg-white border-b border-border shadow-xs sticky top-0 z-50 print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
          {/* Logo + Brand */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-brand-amber flex items-center justify-center text-white text-lg font-bold shadow">
              🪷
            </div>
            <div className="leading-tight">
              <p className="font-display font-bold text-brand-maroon text-sm leading-4">
                Shree Peepleshwar Mahadev
              </p>
              <p className="text-xs text-muted-foreground font-medium">
                Sweets and Farsan
              </p>
            </div>
          </div>

          {/* Nav links */}
          <nav className="hidden md:flex items-center gap-1">
            <NavLink
              active={page === "dashboard"}
              onClick={() => {
                setViewingInvoice(null);
                setPage("dashboard");
              }}
              icon={<LayoutDashboard className="w-4 h-4" />}
              label="Dashboard"
              ocid="nav.dashboard.link"
            />
            <NavLink
              active={page === "new-invoice"}
              onClick={() => setPage("new-invoice")}
              icon={<PlusCircle className="w-4 h-4" />}
              label="New Invoice"
              ocid="nav.new_invoice.link"
            />
          </nav>

          {/* Right */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="p-2 rounded-full hover:bg-muted transition-colors"
              aria-label="Notifications"
            >
              <Bell className="w-5 h-5 text-muted-foreground" />
            </button>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-brand-teal flex items-center justify-center text-white text-xs font-bold">
                AD
              </div>
              <span className="text-sm font-medium hidden sm:block">Admin</span>
            </div>
          </div>
        </div>
      </header>

      {/* Title band */}
      <div className="bg-brand-amber print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex items-center gap-2">
            <FileText className="w-6 h-6 text-white opacity-80" />
            <h1 className="text-white text-2xl font-bold tracking-wide">
              {page === "dashboard" && "Invoice Dashboard"}
              {page === "new-invoice" && "Create New Invoice"}
              {page === "view-invoice" && "View Invoice"}
              {page === "edit-invoice" && "Edit Invoice"}
            </h1>
          </div>
        </div>
      </div>

      {/* Main */}
      <main className="flex-1 bg-background">
        {page === "dashboard" && (
          <Dashboard
            onNewInvoice={() => setPage("new-invoice")}
            onViewInvoice={handleViewInvoice}
          />
        )}
        {page === "new-invoice" && (
          <NewInvoice onBack={handleBack} onSuccess={handleBack} />
        )}
        {page === "view-invoice" && viewingInvoice && (
          <ViewInvoice
            invoice={viewingInvoice}
            onBack={handleBack}
            onEdit={handleEditInvoice}
          />
        )}
        {page === "edit-invoice" && viewingInvoice && (
          <EditInvoice
            invoice={viewingInvoice}
            onBack={handleBackFromEdit}
            onSuccess={handleEditSuccess}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-border py-4 text-center text-xs text-muted-foreground print:hidden">
        © {new Date().getFullYear()}.{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-foreground transition-colors"
        >
          Built with ❤️ using caffeine.ai
        </a>
      </footer>
    </div>
  );
}

function NavLink({
  active,
  onClick,
  icon,
  label,
  ocid,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  ocid: string;
}) {
  return (
    <button
      type="button"
      data-ocid={ocid}
      onClick={onClick}
      className={`flex items-center gap-1.5 px-4 py-2 text-sm font-medium transition-colors relative ${
        active
          ? "text-brand-amber"
          : "text-muted-foreground hover:text-foreground"
      }`}
    >
      {icon}
      {label}
      {active && (
        <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-amber rounded-t" />
      )}
    </button>
  );
}
