import { Button } from "@/components/ui/button";
import html2canvas from "html2canvas";
import { ArrowLeft, Loader2, Pencil, Printer, Share2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { Invoice } from "../backend.d";
import InvoicePrintPanel from "../components/InvoicePrintPanel";

interface Props {
  invoice: Invoice;
  onBack: () => void;
  onEdit: () => void;
}

export default function ViewInvoice({ invoice, onBack, onEdit }: Props) {
  const [sharing, setSharing] = useState(false);

  const rows = invoice.lineItems.map((li, idx) => ({
    id: idx,
    particular: li.particular,
    rate: (Number(li.rate) / 100).toString(),
    kgs: (Number(li.quantity) / 1000).toString(),
  }));

  const grandTotal = Number(invoice.grandTotal) / 100;
  const subtotal = rows.reduce(
    (s, r) =>
      s + (Number.parseFloat(r.rate) || 0) * (Number.parseFloat(r.kgs) || 0),
    0,
  );
  const oldBalance = grandTotal - subtotal > 0.005 ? grandTotal - subtotal : 0;

  const invoiceNo = `INV-${invoice.invoiceNumber.toString().padStart(4, "0")}`;

  const invoiceData = {
    date: invoice.date,
    invoiceNo,
    customerName: invoice.customerName,
    customerContact: invoice.customerContact,
    customerAddress: invoice.customerAddress,
    rows,
    notes: invoice.notes,
    subtotal,
    grandTotal,
    oldBalance,
  };

  async function handleShareWhatsApp() {
    setSharing(true);
    let objectUrl: string | null = null;
    try {
      const el = document.getElementById("invoice-printable");
      if (!el) throw new Error("Invoice element not found");

      const canvas = await html2canvas(el, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
        logging: false,
      });

      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (b) => (b ? resolve(b) : reject(new Error("Canvas toBlob failed"))),
          "image/png",
        );
      });

      const fileName = `${invoiceNo}-${invoice.customerName || "invoice"}.png`;
      const file = new File([blob], fileName, { type: "image/png" });
      objectUrl = URL.createObjectURL(blob);

      const whatsappText = encodeURIComponent(
        `Invoice ${invoiceNo}\nCustomer: ${invoice.customerName || "-"}\nAmount: ₹${grandTotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}\n\nPlease find the attached invoice image.`,
      );

      // Try Web Share API with file (works on mobile browsers)
      let shared = false;
      if (
        typeof navigator.canShare === "function" &&
        navigator.canShare({ files: [file] })
      ) {
        try {
          await navigator.share({
            files: [file],
            title: `Invoice ${invoiceNo}`,
            text: `Invoice ${invoiceNo} for ${invoice.customerName || "customer"} - ₹${grandTotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}`,
          });
          shared = true;
        } catch (shareErr) {
          if (shareErr instanceof Error && shareErr.name === "AbortError") {
            return; // User cancelled share sheet
          }
          // Share API failed — fall through to download fallback
        }
      }

      if (!shared) {
        // Fallback: download image then open WhatsApp web
        const a = document.createElement("a");
        a.href = objectUrl;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);

        setTimeout(() => {
          window.open(`https://wa.me/?text=${whatsappText}`, "_blank");
        }, 600);
        toast.info("Invoice image downloaded. Attach it in WhatsApp.");
      }
    } catch (err) {
      console.error("Share error:", err);
      toast.error("Could not share invoice. Please try again.");
    } finally {
      setSharing(false);
      if (objectUrl) setTimeout(() => URL.revokeObjectURL(objectUrl!), 3000);
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <div className="bg-white rounded-lg shadow-card border border-border overflow-hidden">
        <div className="px-6 py-4 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button
              data-ocid="view_invoice.back.button"
              variant="ghost"
              size="sm"
              onClick={onBack}
              className="gap-1.5 -ml-2"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </Button>
            <div className="h-5 w-px bg-border" />
            <h2 className="font-semibold">
              Invoice{" "}
              <span className="text-brand-amber">{invoiceData.invoiceNo}</span>
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <Button
              data-ocid="view_invoice.edit.button"
              variant="outline"
              size="sm"
              onClick={onEdit}
              className="gap-1.5"
            >
              <Pencil className="w-4 h-4" /> Edit
            </Button>
            <Button
              data-ocid="view_invoice.whatsapp.button"
              variant="outline"
              size="sm"
              onClick={handleShareWhatsApp}
              disabled={sharing}
              className="gap-1.5 border-green-500 text-green-700 hover:bg-green-50"
            >
              {sharing ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Share2 className="w-4 h-4" />
              )}
              {sharing ? "Preparing…" : "Share on WhatsApp"}
            </Button>
            <Button
              data-ocid="view_invoice.print.button"
              onClick={() => window.print()}
              className="bg-brand-teal hover:bg-brand-teal/90 text-white gap-1.5"
            >
              <Printer className="w-4 h-4" /> Print to PDF
            </Button>
          </div>
        </div>
        <div className="p-6">
          <InvoicePrintPanel data={invoiceData} readonly />
        </div>
      </div>
    </div>
  );
}
