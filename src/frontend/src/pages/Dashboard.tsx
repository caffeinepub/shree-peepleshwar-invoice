import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Eye, FileText, IndianRupee, PlusCircle, Trash2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import type { Invoice } from "../backend.d";
import { useDeleteInvoice, useGetAllInvoices } from "../hooks/useQueries";

interface Props {
  onNewInvoice: () => void;
  onViewInvoice: (invoice: Invoice) => void;
}

export default function Dashboard({ onNewInvoice, onViewInvoice }: Props) {
  const { data: invoices = [], isLoading } = useGetAllInvoices();
  const deleteMutation = useDeleteInvoice();
  const [deletingId, setDeletingId] = useState<bigint | null>(null);

  const sorted = [...invoices].sort(
    (a, b) => Number(b.invoiceNumber) - Number(a.invoiceNumber),
  );

  function formatCurrency(val: bigint) {
    return `₹${(Number(val) / 100).toLocaleString("en-IN", { minimumFractionDigits: 2 })}`;
  }

  async function handleDelete(invoiceNumber: bigint) {
    setDeletingId(invoiceNumber);
    try {
      await deleteMutation.mutateAsync(invoiceNumber);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <StatCard
          label="Total Invoices"
          value={invoices.length.toString()}
          icon={<FileText className="w-5 h-5" />}
        />
        <StatCard
          label="Total Revenue"
          value={formatCurrency(
            invoices.reduce((s, i) => s + i.grandTotal, 0n),
          )}
          icon={<IndianRupee className="w-5 h-5" />}
        />
        <div className="bg-white rounded-lg shadow-card p-5 flex items-center justify-between border border-border">
          <div>
            <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">
              Quick Action
            </p>
            <p className="text-sm font-semibold mt-1">Create an invoice</p>
          </div>
          <Button
            data-ocid="dashboard.new_invoice.primary_button"
            onClick={onNewInvoice}
            className="bg-brand-teal hover:bg-brand-teal/90 text-white gap-1.5"
          >
            <PlusCircle className="w-4 h-4" />
            New
          </Button>
        </div>
      </div>

      {/* Invoice table */}
      <div className="bg-white rounded-lg shadow-card border border-border overflow-hidden">
        <div className="px-6 py-4 border-b border-border flex items-center justify-between">
          <h2 className="font-semibold text-base">All Invoices</h2>
          <Button
            data-ocid="dashboard.new_invoice.secondary_button"
            variant="outline"
            size="sm"
            onClick={onNewInvoice}
            className="gap-1.5"
          >
            <PlusCircle className="w-4 h-4" />
            New Invoice
          </Button>
        </div>

        {isLoading ? (
          <div
            data-ocid="dashboard.loading_state"
            className="py-16 text-center text-muted-foreground"
          >
            <div className="animate-spin w-8 h-8 border-4 border-brand-teal border-t-transparent rounded-full mx-auto mb-3" />
            Loading invoices…
          </div>
        ) : sorted.length === 0 ? (
          <div data-ocid="dashboard.empty_state" className="py-20 text-center">
            <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-40" />
            <p className="text-muted-foreground font-medium">No invoices yet</p>
            <p className="text-sm text-muted-foreground mt-1">
              Create your first invoice to get started.
            </p>
            <Button
              data-ocid="dashboard.empty_state.primary_button"
              onClick={onNewInvoice}
              className="mt-4 bg-brand-teal hover:bg-brand-teal/90 text-white gap-1.5"
            >
              <PlusCircle className="w-4 h-4" /> Create Invoice
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm" data-ocid="dashboard.table">
              <thead>
                <tr className="bg-brand-beige text-left">
                  <th className="px-5 py-3 font-semibold text-brand-maroon">
                    Invoice #
                  </th>
                  <th className="px-5 py-3 font-semibold text-brand-maroon">
                    Date
                  </th>
                  <th className="px-5 py-3 font-semibold text-brand-maroon">
                    Customer
                  </th>
                  <th className="px-5 py-3 font-semibold text-brand-maroon">
                    Contact
                  </th>
                  <th className="px-5 py-3 font-semibold text-brand-maroon text-right">
                    Amount
                  </th>
                  <th className="px-5 py-3 font-semibold text-brand-maroon text-center">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                <AnimatePresence>
                  {sorted.map((inv, idx) => (
                    <motion.tr
                      key={inv.invoiceNumber.toString()}
                      data-ocid={`dashboard.row.item.${idx + 1}`}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ delay: idx * 0.04 }}
                      className="border-t border-border hover:bg-muted/40 transition-colors"
                    >
                      <td className="px-5 py-3">
                        <Badge
                          variant="secondary"
                          className="font-mono text-xs"
                        >
                          INV-{inv.invoiceNumber.toString().padStart(4, "0")}
                        </Badge>
                      </td>
                      <td className="px-5 py-3 text-muted-foreground">
                        {inv.date}
                      </td>
                      <td className="px-5 py-3 font-medium">
                        {inv.customerName || "—"}
                      </td>
                      <td className="px-5 py-3 text-muted-foreground">
                        {inv.customerContact || "—"}
                      </td>
                      <td className="px-5 py-3 text-right font-semibold">
                        {formatCurrency(inv.grandTotal)}
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center justify-center gap-2">
                          <Button
                            data-ocid={`dashboard.row.edit_button.${idx + 1}`}
                            variant="ghost"
                            size="sm"
                            onClick={() => onViewInvoice(inv)}
                            className="gap-1"
                          >
                            <Eye className="w-3.5 h-3.5" /> View
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                data-ocid={`dashboard.row.delete_button.${idx + 1}`}
                                variant="ghost"
                                size="sm"
                                className="text-destructive hover:text-destructive gap-1"
                              >
                                <Trash2 className="w-3.5 h-3.5" /> Delete
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent data-ocid="dashboard.delete.dialog">
                              <AlertDialogHeader>
                                <AlertDialogTitle>
                                  Delete Invoice?
                                </AlertDialogTitle>
                                <AlertDialogDescription>
                                  This will permanently delete invoice INV-
                                  {inv.invoiceNumber
                                    .toString()
                                    .padStart(4, "0")}
                                  . This action cannot be undone.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel data-ocid="dashboard.delete.cancel_button">
                                  Cancel
                                </AlertDialogCancel>
                                <AlertDialogAction
                                  data-ocid="dashboard.delete.confirm_button"
                                  onClick={() =>
                                    handleDelete(inv.invoiceNumber)
                                  }
                                  disabled={deletingId === inv.invoiceNumber}
                                  className="bg-destructive hover:bg-destructive/90 text-white"
                                >
                                  {deletingId === inv.invoiceNumber
                                    ? "Deleting…"
                                    : "Delete"}
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  icon,
}: { label: string; value: string; icon: React.ReactNode }) {
  return (
    <div className="bg-white rounded-lg shadow-card p-5 border border-border">
      <div className="flex items-center justify-between mb-2">
        <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">
          {label}
        </p>
        <span className="text-brand-teal opacity-70">{icon}</span>
      </div>
      <p className="text-2xl font-bold text-foreground">{value}</p>
    </div>
  );
}
