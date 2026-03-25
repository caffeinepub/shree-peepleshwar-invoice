import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface LineItem {
    total: bigint;
    rate: bigint;
    particular: string;
    quantity: bigint;
}
export interface Invoice {
    customerName: string;
    lineItems: Array<LineItem>;
    customerContact: string;
    customerAddress: string;
    date: string;
    grandTotal: bigint;
    invoiceNumber: bigint;
    notes: string;
}
export interface backendInterface {
    createInvoice(date: string, customerName: string, customerContact: string, customerAddress: string, lineItems: Array<LineItem>, grandTotal: bigint, notes: string): Promise<bigint>;
    deleteInvoice(invoiceNumber: bigint): Promise<void>;
    getAllInvoices(): Promise<Array<Invoice>>;
    getInvoice(invoiceNumber: bigint): Promise<Invoice>;
    updateInvoice(invoiceNumber: bigint, date: string, customerName: string, customerContact: string, customerAddress: string, lineItems: Array<LineItem>, grandTotal: bigint, notes: string): Promise<void>;
}
