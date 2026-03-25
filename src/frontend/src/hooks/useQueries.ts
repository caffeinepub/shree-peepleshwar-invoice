import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Invoice, LineItem } from "../backend.d";
import { useActor } from "./useActor";

export function useGetAllInvoices() {
  const { actor, isFetching } = useActor();
  return useQuery<Invoice[]>({
    queryKey: ["invoices"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllInvoices();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetInvoice(invoiceNumber: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery<Invoice>({
    queryKey: ["invoice", invoiceNumber?.toString()],
    queryFn: async () => {
      if (!actor || invoiceNumber === null) throw new Error("No invoice");
      return actor.getInvoice(invoiceNumber);
    },
    enabled: !!actor && !isFetching && invoiceNumber !== null,
  });
}

export function useCreateInvoice() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      date: string;
      customerName: string;
      customerContact: string;
      customerAddress: string;
      lineItems: LineItem[];
      grandTotal: bigint;
      notes: string;
    }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.createInvoice(
        data.date,
        data.customerName,
        data.customerContact,
        data.customerAddress,
        data.lineItems,
        data.grandTotal,
        data.notes,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["invoices"] });
    },
  });
}

export function useUpdateInvoice() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      invoiceNumber: bigint;
      date: string;
      customerName: string;
      customerContact: string;
      customerAddress: string;
      lineItems: LineItem[];
      grandTotal: bigint;
      notes: string;
    }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.updateInvoice(
        data.invoiceNumber,
        data.date,
        data.customerName,
        data.customerContact,
        data.customerAddress,
        data.lineItems,
        data.grandTotal,
        data.notes,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["invoices"] });
    },
  });
}

export function useDeleteInvoice() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (invoiceNumber: bigint) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.deleteInvoice(invoiceNumber);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["invoices"] });
    },
  });
}
