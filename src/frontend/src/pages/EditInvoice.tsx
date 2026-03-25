import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Loader2, PlusCircle, Printer, Save } from "lucide-react";
import { motion } from "motion/react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import type { Invoice, LineItem } from "../backend.d";
import InvoicePrintPanel from "../components/InvoicePrintPanel";
import { useUpdateInvoice } from "../hooks/useQueries";

interface Props {
  invoice: Invoice;
  onBack: () => void;
  onSuccess: (updatedInvoice: Invoice) => void;
}

interface RowItem {
  id: number;
  particular: string;
  rate: string;
  kgs: string;
}

let rowCounter = 100;
function makeRow(particular = "", rate = "", kgs = ""): RowItem {
  return { id: ++rowCounter, particular, rate, kgs };
}

export default function EditInvoice({ invoice, onBack, onSuccess }: Props) {
  const updateMutation = useUpdateInvoice();
  const printRef = useRef<HTMLDivElement>(null);

  const invoiceLabel = `INV-${invoice.invoiceNumber.toString().padStart(4, "0")}`;

  // Pre-fill from existing invoice
  const [date, setDate] = useState(invoice.date);
  const [customerName, setCustomerName] = useState(invoice.customerName);
  const [customerContact, setCustomerContact] = useState(
    invoice.customerContact,
  );
  const [customerAddress, setCustomerAddress] = useState(
    invoice.customerAddress,
  );
  const [notes, setNotes] = useState(invoice.notes);

  // Reconstruct rows from lineItems
  const [rows, setRows] = useState<RowItem[]>(() =>
    invoice.lineItems.length > 0
      ? invoice.lineItems.map((li) =>
          makeRow(
            li.particular,
            (Number(li.rate) / 100).toString(),
            (Number(li.quantity) / 1000).toString(),
          ),
        )
      : [makeRow()],
  );

  // Derive old balance from grand total vs subtotal
  const originalSubtotal = invoice.lineItems.reduce(
    (s, li) => s + (Number(li.rate) / 100) * (Number(li.quantity) / 1000),
    0,
  );
  const originalGrandTotal = Number(invoice.grandTotal) / 100;
  const derivedOldBalance = Math.max(0, originalGrandTotal - originalSubtotal);
  const [oldBalance, setOldBalance] = useState(
    derivedOldBalance > 0.005 ? derivedOldBalance.toFixed(2) : "",
  );

  function updateRow(
    id: number,
    field: keyof Omit<RowItem, "id">,
    value: string,
  ) {
    setRows((prev) =>
      prev.map((r) => (r.id === id ? { ...r, [field]: value } : r)),
    );
  }

  function addRow() {
    setRows((prev) => [...prev, makeRow()]);
  }

  function removeRow(id: number) {
    setRows((prev) =>
      prev.length > 1 ? prev.filter((r) => r.id !== id) : prev,
    );
  }

  function rowTotal(row: RowItem): number {
    return (
      (Number.parseFloat(row.rate) || 0) * (Number.parseFloat(row.kgs) || 0)
    );
  }

  const subtotal = rows.reduce((s, r) => s + rowTotal(r), 0);
  const grandTotal = subtotal + (Number.parseFloat(oldBalance) || 0);

  function toLineItems(): LineItem[] {
    return rows
      .filter((r) => r.particular.trim())
      .map((r) => ({
        particular: r.particular,
        rate: BigInt(Math.round(Number.parseFloat(r.rate || "0") * 100)),
        quantity: BigInt(Math.round(Number.parseFloat(r.kgs || "0") * 1000)),
        total: BigInt(Math.round(rowTotal(r) * 100)),
      }));
  }

  async function handleSave() {
    if (!customerName.trim()) {
      toast.error("Please enter customer name");
      return;
    }
    const lineItems = toLineItems();
    if (lineItems.length === 0) {
      toast.error("Add at least one item with a description");
      return;
    }
    try {
      await updateMutation.mutateAsync({
        invoiceNumber: invoice.invoiceNumber,
        date,
        customerName: customerName.trim(),
        customerContact: customerContact.trim(),
        customerAddress: customerAddress.trim(),
        lineItems,
        grandTotal: BigInt(Math.round(grandTotal * 100)),
        notes: notes.trim(),
      });
      toast.success("Invoice updated successfully!");
      const updatedInvoice: Invoice = {
        ...invoice,
        date,
        customerName: customerName.trim(),
        customerContact: customerContact.trim(),
        customerAddress: customerAddress.trim(),
        lineItems,
        grandTotal: BigInt(Math.round(grandTotal * 100)),
        notes: notes.trim(),
      };
      onSuccess(updatedInvoice);
    } catch {
      toast.error("Failed to update invoice. Please try again.");
    }
  }

  const invoiceData = {
    date,
    invoiceNo: invoiceLabel,
    customerName,
    customerContact,
    customerAddress,
    rows,
    notes,
    subtotal,
    grandTotal,
    oldBalance: Number.parseFloat(oldBalance) || 0,
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="bg-white rounded-lg shadow-card border border-border overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-border flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={onBack}
            className="gap-1.5 -ml-2"
          >
            <ArrowLeft className="w-4 h-4" /> Back
          </Button>
          <div className="h-5 w-px bg-border" />
          <h2 className="font-semibold text-base">
            Edit Invoice{" "}
            <span className="text-brand-amber">{invoiceLabel}</span>
          </h2>
        </div>

        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="edit-date">Date</Label>
              <Input
                id="edit-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Invoice Number</Label>
              <Input value={invoiceLabel} disabled className="bg-muted" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-cust-name">Billed To (Customer Name)</Label>
              <Input
                id="edit-cust-name"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Customer / Company Name"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-cust-contact">Customer Mobile</Label>
              <Input
                id="edit-cust-contact"
                value={customerContact}
                onChange={(e) => setCustomerContact(e.target.value)}
                placeholder="+91 XXXXX XXXXX"
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="edit-cust-address">Customer Address</Label>
              <Textarea
                id="edit-cust-address"
                value={customerAddress}
                onChange={(e) => setCustomerAddress(e.target.value)}
                placeholder="Street, City, State - PIN"
                rows={2}
              />
            </div>
          </div>

          <InvoicePrintPanel
            ref={printRef}
            data={invoiceData}
            onUpdateRow={updateRow}
            onRemoveRow={removeRow}
          />

          <Button
            variant="outline"
            size="sm"
            onClick={addRow}
            className="gap-1.5 border-dashed border-brand-teal text-brand-teal hover:bg-brand-teal/5"
          >
            <PlusCircle className="w-4 h-4" /> Add New Row
          </Button>

          <div className="flex items-end gap-3 p-4 rounded-md border border-orange-200 bg-orange-50">
            <div className="space-y-1.5 flex-1">
              <Label
                htmlFor="edit-old-balance"
                className="text-orange-700 font-semibold"
              >
                Old Balance (if any)
              </Label>
              <Input
                id="edit-old-balance"
                value={oldBalance}
                onChange={(e) => setOldBalance(e.target.value)}
                placeholder="0.00"
                type="number"
                min="0"
                className="border-orange-300 focus-visible:ring-orange-400"
              />
            </div>
            {oldBalance && Number(oldBalance) > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setOldBalance("")}
                className="text-muted-foreground hover:text-destructive mb-0.5"
              >
                Clear
              </Button>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="edit-notes">Notes / Terms &amp; Conditions</Label>
            <Textarea
              id="edit-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Payment terms, delivery details, thank you note…"
              rows={3}
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <Button
              variant="outline"
              onClick={handleSave}
              disabled={updateMutation.isPending}
              className="gap-1.5"
            >
              {updateMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              {updateMutation.isPending ? "Saving…" : "Save Changes"}
            </Button>
            <Button
              onClick={() => window.print()}
              className="bg-brand-teal hover:bg-brand-teal/90 text-white gap-1.5"
            >
              <Printer className="w-4 h-4" /> Print to PDF
            </Button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
