import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Loader2, PlusCircle, Printer, Save } from "lucide-react";
import { motion } from "motion/react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import type { LineItem } from "../backend.d";
import InvoicePrintPanel from "../components/InvoicePrintPanel";
import { useCreateInvoice } from "../hooks/useQueries";

interface Props {
  onBack: () => void;
  onSuccess: () => void;
}

interface RowItem {
  id: number;
  particular: string;
  rate: string;
  kgs: string;
}

let rowCounter = 0;
function newRow(): RowItem {
  return { id: ++rowCounter, particular: "", rate: "", kgs: "" };
}

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

function genInvoiceNumber() {
  const year = new Date().getFullYear();
  return `INV-${year}-0001`;
}

export default function NewInvoice({ onBack, onSuccess }: Props) {
  const createMutation = useCreateInvoice();
  const printRef = useRef<HTMLDivElement>(null);

  const [date, setDate] = useState(todayStr());
  const [invoiceNo, setInvoiceNo] = useState(() => genInvoiceNumber());
  const [customerName, setCustomerName] = useState("");
  const [customerContact, setCustomerContact] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [rows, setRows] = useState<RowItem[]>([newRow()]);
  const [notes, setNotes] = useState("");
  const [oldBalance, setOldBalance] = useState("");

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
    setRows((prev) => [...prev, newRow()]);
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
      await createMutation.mutateAsync({
        date,
        customerName: customerName.trim(),
        customerContact: customerContact.trim(),
        customerAddress: customerAddress.trim(),
        lineItems,
        grandTotal: BigInt(Math.round(grandTotal * 100)),
        notes: notes.trim(),
      });
      toast.success("Invoice saved successfully!");
      onSuccess();
    } catch {
      toast.error("Failed to save invoice. Please try again.");
    }
  }

  const invoiceData = {
    date,
    invoiceNo,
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
        {/* Card header */}
        <div className="px-6 py-4 border-b border-border flex items-center gap-3">
          <Button
            data-ocid="new_invoice.back.button"
            variant="ghost"
            size="sm"
            onClick={onBack}
            className="gap-1.5 -ml-2"
          >
            <ArrowLeft className="w-4 h-4" /> Back
          </Button>
          <div className="h-5 w-px bg-border" />
          <h2 className="font-semibold text-base">
            Generate Invoice{" "}
            <span className="text-brand-amber">{invoiceNo}</span>
          </h2>
        </div>

        <div className="p-6 space-y-6">
          {/* Meta fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="inv-date">Date</Label>
              <Input
                id="inv-date"
                data-ocid="new_invoice.date.input"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="inv-no">Invoice Number</Label>
              <Input
                id="inv-no"
                data-ocid="new_invoice.invoice_no.input"
                value={invoiceNo}
                onChange={(e) => setInvoiceNo(e.target.value)}
                placeholder="INV-2026-0001"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cust-name">Billed To (Customer Name)</Label>
              <Input
                id="cust-name"
                data-ocid="new_invoice.customer_name.input"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Customer / Company Name"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cust-contact">Customer Mobile</Label>
              <Input
                id="cust-contact"
                data-ocid="new_invoice.customer_contact.input"
                value={customerContact}
                onChange={(e) => setCustomerContact(e.target.value)}
                placeholder="+91 XXXXX XXXXX"
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="cust-address">Customer Address</Label>
              <Textarea
                id="cust-address"
                data-ocid="new_invoice.customer_address.textarea"
                value={customerAddress}
                onChange={(e) => setCustomerAddress(e.target.value)}
                placeholder="Street, City, State - PIN"
                rows={2}
              />
            </div>
          </div>

          {/* Invoice Preview Panel (also used for print) */}
          <InvoicePrintPanel
            ref={printRef}
            data={invoiceData}
            onUpdateRow={updateRow}
            onRemoveRow={removeRow}
          />

          {/* Add Row */}
          <Button
            data-ocid="new_invoice.add_row.button"
            variant="outline"
            size="sm"
            onClick={addRow}
            className="gap-1.5 border-dashed border-brand-teal text-brand-teal hover:bg-brand-teal/5"
          >
            <PlusCircle className="w-4 h-4" /> Add New Row
          </Button>

          {/* Old Balance */}
          <div className="flex items-end gap-3 p-4 rounded-md border border-orange-200 bg-orange-50">
            <div className="space-y-1.5 flex-1">
              <Label
                htmlFor="old-balance"
                className="text-orange-700 font-semibold"
              >
                Old Balance (if any)
              </Label>
              <Input
                id="old-balance"
                data-ocid="new_invoice.old_balance.input"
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

          {/* Notes */}
          <div className="space-y-1.5">
            <Label htmlFor="notes">Notes / Terms &amp; Conditions</Label>
            <Textarea
              id="notes"
              data-ocid="new_invoice.notes.textarea"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Payment terms, delivery details, thank you note…"
              rows={3}
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <Button
              data-ocid="new_invoice.save.button"
              variant="outline"
              onClick={handleSave}
              disabled={createMutation.isPending}
              className="gap-1.5"
            >
              {createMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              {createMutation.isPending ? "Saving…" : "Save Invoice"}
            </Button>
            <Button
              data-ocid="new_invoice.print.button"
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
