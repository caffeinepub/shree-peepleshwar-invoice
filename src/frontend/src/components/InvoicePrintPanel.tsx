import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Trash2 } from "lucide-react";
import { forwardRef } from "react";

interface RowItem {
  id: number;
  particular: string;
  rate: string;
  kgs: string;
}

export interface InvoiceData {
  date: string;
  invoiceNo: string;
  customerName: string;
  customerContact: string;
  customerAddress: string;
  rows: RowItem[];
  notes: string;
  subtotal: number;
  grandTotal: number;
  oldBalance: number;
}

interface Props {
  data: InvoiceData;
  readonly?: boolean;
  onUpdateRow?: (
    id: number,
    field: keyof Omit<RowItem, "id">,
    value: string,
  ) => void;
  onRemoveRow?: (id: number) => void;
}

const BUSINESS = {
  name: "Shree Peepleshwar Mahadev Sweets and Farsan",
  address: "Samarth Nagar, 5th Cross, Belagavi, Karnataka - 590001",
  contacts: ["9916063497", "8050889011"],
};

function formatINR(val: number) {
  return val.toLocaleString("en-IN", { minimumFractionDigits: 2 });
}

function rowTotal(row: RowItem): number {
  return (Number.parseFloat(row.rate) || 0) * (Number.parseFloat(row.kgs) || 0);
}

const InvoicePrintPanel = forwardRef<HTMLDivElement, Props>(
  function InvoicePrintPanel(
    { data, readonly = false, onUpdateRow, onRemoveRow },
    ref,
  ) {
    const {
      date,
      invoiceNo,
      customerName,
      customerContact,
      customerAddress,
      rows,
      notes,
      subtotal,
      grandTotal,
      oldBalance,
    } = data;

    return (
      <div
        id="invoice-printable"
        ref={ref}
        className="border border-border rounded-md bg-white overflow-hidden"
      >
        {/* ── Business Header ── */}
        <div className="bg-brand-maroon text-white px-6 py-5">
          <h1 className="font-display text-xl font-bold leading-tight">
            {BUSINESS.name}
          </h1>
          <p className="text-sm opacity-80 mt-1">{BUSINESS.address}</p>
          <p className="text-sm opacity-80">
            📞 {BUSINESS.contacts.join(" | ")}
          </p>
        </div>

        {/* ── Billing Meta ── */}
        <div className="grid grid-cols-2 gap-4 px-6 py-4 border-b border-border bg-muted/30">
          <div className="space-y-1 text-sm">
            <p className="font-semibold text-muted-foreground uppercase text-xs tracking-wide">
              Billed To
            </p>
            <p className="font-semibold">
              {customerName || (
                <span className="text-muted-foreground italic">
                  Customer Name
                </span>
              )}
            </p>
            {customerContact && (
              <p className="text-muted-foreground">{customerContact}</p>
            )}
            {customerAddress && (
              <p className="text-muted-foreground whitespace-pre-wrap">
                {customerAddress}
              </p>
            )}
          </div>
          <div className="space-y-1 text-sm text-right">
            <div>
              <span className="text-muted-foreground text-xs font-medium uppercase tracking-wide">
                Date:{" "}
              </span>
              <span className="font-medium">{date}</span>
            </div>
            <div>
              <span className="text-muted-foreground text-xs font-medium uppercase tracking-wide">
                Invoice No:{" "}
              </span>
              <span className="font-semibold text-brand-amber">
                {invoiceNo}
              </span>
            </div>
          </div>
        </div>

        {/* ── Line Items Table ── */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="print-table-header bg-brand-beige">
                <th className="px-4 py-3 font-bold text-brand-maroon text-center w-10">
                  SN
                </th>
                <th className="px-4 py-3 font-bold text-brand-maroon text-left">
                  Particulars
                </th>
                <th className="px-4 py-3 font-bold text-brand-maroon text-center">
                  Rate (₹)
                </th>
                <th className="px-4 py-3 font-bold text-brand-maroon text-center">
                  KGs
                </th>
                <th className="px-4 py-3 font-bold text-brand-maroon text-right">
                  Total (₹)
                </th>
                {!readonly && <th className="px-3 py-3 w-8" />}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, idx) => (
                <tr
                  key={row.id}
                  data-ocid={`invoice.item.${idx + 1}`}
                  className="border-t border-border hover:bg-muted/20 transition-colors"
                >
                  <td className="px-4 py-2 text-center text-muted-foreground">
                    {idx + 1}
                  </td>
                  <td className="px-4 py-2">
                    {readonly ? (
                      <span>{row.particular}</span>
                    ) : (
                      <Input
                        data-ocid={`invoice.particular.input.${idx + 1}`}
                        value={row.particular}
                        onChange={(e) =>
                          onUpdateRow?.(row.id, "particular", e.target.value)
                        }
                        placeholder="Item description"
                        className="h-8 text-sm border-0 shadow-none px-1 focus-visible:ring-1"
                      />
                    )}
                  </td>
                  <td className="px-4 py-2 text-center">
                    {readonly ? (
                      <span>{row.rate}</span>
                    ) : (
                      <Input
                        data-ocid={`invoice.rate.input.${idx + 1}`}
                        value={row.rate}
                        onChange={(e) =>
                          onUpdateRow?.(row.id, "rate", e.target.value)
                        }
                        placeholder="0.00"
                        type="number"
                        min="0"
                        className="h-8 text-sm text-center border-0 shadow-none px-1 focus-visible:ring-1"
                      />
                    )}
                  </td>
                  <td className="px-4 py-2 text-center">
                    {readonly ? (
                      <span>{row.kgs}</span>
                    ) : (
                      <Input
                        data-ocid={`invoice.kgs.input.${idx + 1}`}
                        value={row.kgs}
                        onChange={(e) =>
                          onUpdateRow?.(row.id, "kgs", e.target.value)
                        }
                        placeholder="0.000"
                        type="number"
                        min="0"
                        className="h-8 text-sm text-center border-0 shadow-none px-1 focus-visible:ring-1"
                      />
                    )}
                  </td>
                  <td className="px-4 py-2 text-right font-medium">
                    ₹{formatINR(rowTotal(row))}
                  </td>
                  {!readonly && (
                    <td className="px-3 py-2">
                      <Button
                        data-ocid={`invoice.delete_button.${idx + 1}`}
                        variant="ghost"
                        size="icon"
                        onClick={() => onRemoveRow?.(row.id)}
                        className="h-7 w-7 text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* ── Totals ── */}
        <div className="flex justify-end border-t border-border">
          <div className="w-72 text-sm">
            <div className="flex justify-between px-5 py-2 border-b border-border">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="font-medium">₹{formatINR(subtotal)}</span>
            </div>
            {oldBalance > 0 && (
              <div className="flex justify-between px-5 py-2 border-b border-border">
                <span className="text-muted-foreground">Old Balance</span>
                <span className="font-medium text-orange-600">
                  ₹{formatINR(oldBalance)}
                </span>
              </div>
            )}
            <div className="flex justify-between px-5 py-3 print-grand-total-row bg-brand-beige/60">
              <span className="font-bold text-brand-maroon text-base">
                Grand Total
              </span>
              <span className="font-bold text-brand-maroon text-lg">
                ₹{formatINR(grandTotal)}
              </span>
            </div>
          </div>
        </div>

        {/* ── Notes ── */}
        {notes && (
          <div className="px-6 py-4 border-t border-border">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1">
              Notes / Terms
            </p>
            <p className="text-sm whitespace-pre-wrap">{notes}</p>
          </div>
        )}

        {/* ── Footer tagline ── */}
        <div className="bg-brand-maroon/5 border-t border-border px-6 py-3 text-center">
          <p className="text-xs text-muted-foreground italic">
            Thank you for your business! 🙏
          </p>
        </div>
      </div>
    );
  },
);

export default InvoicePrintPanel;
