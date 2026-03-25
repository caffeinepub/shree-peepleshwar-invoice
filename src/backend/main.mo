import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";

actor {
  type LineItem = {
    particular : Text;
    rate : Int;
    quantity : Int;
    total : Int;
  };

  // Legacy type without customerAddress -- kept so old stable data loads into
  // `invoices` without a type error. Do not remove until all data is migrated.
  type InvoiceV1 = {
    invoiceNumber : Nat;
    date : Text;
    customerName : Text;
    customerContact : Text;
    lineItems : [LineItem];
    grandTotal : Int;
    notes : Text;
  };

  type Invoice = {
    invoiceNumber : Nat;
    date : Text;
    customerName : Text;
    customerContact : Text;
    customerAddress : Text;
    lineItems : [LineItem];
    grandTotal : Int;
    notes : Text;
  };

  module Invoice {
    public func compare(i1 : Invoice, i2 : Invoice) : Order.Order {
      Nat.compare(i1.invoiceNumber, i2.invoiceNumber);
    };
  };

  // Kept with the OLD name + OLD type so the old stable data is loaded here.
  // After postupgrade migration this map will be empty and only invoicesV2 is used.
  let invoices = Map.empty<Nat, InvoiceV1>();

  // Active storage -- holds new invoices and migrated legacy invoices.
  let invoicesV2 = Map.empty<Nat, Invoice>();

  stable var migrationDone : Bool = false;
  stable var nextInvoiceNumber : Nat = 1;

  system func postupgrade() {
    if (not migrationDone) {
      var maxSeen : Nat = 0;
      for (v in invoices.values()) {
        let migrated : Invoice = {
          invoiceNumber = v.invoiceNumber;
          date = v.date;
          customerName = v.customerName;
          customerContact = v.customerContact;
          customerAddress = "";
          lineItems = v.lineItems;
          grandTotal = v.grandTotal;
          notes = v.notes;
        };
        invoicesV2.add(v.invoiceNumber, migrated);
        if (v.invoiceNumber > maxSeen) { maxSeen := v.invoiceNumber };
      };
      if (maxSeen >= nextInvoiceNumber) {
        nextInvoiceNumber := maxSeen + 1;
      };
      migrationDone := true;
    };
  };

  public shared ({ caller }) func createInvoice(
    date : Text,
    customerName : Text,
    customerContact : Text,
    customerAddress : Text,
    lineItems : [LineItem],
    grandTotal : Int,
    notes : Text,
  ) : async Nat {
    let invoice : Invoice = {
      invoiceNumber = nextInvoiceNumber;
      date;
      customerName;
      customerContact;
      customerAddress;
      lineItems;
      grandTotal;
      notes;
    };
    invoicesV2.add(nextInvoiceNumber, invoice);
    let n = nextInvoiceNumber;
    nextInvoiceNumber += 1;
    n;
  };

  public shared ({ caller }) func updateInvoice(
    invoiceNumber : Nat,
    date : Text,
    customerName : Text,
    customerContact : Text,
    customerAddress : Text,
    lineItems : [LineItem],
    grandTotal : Int,
    notes : Text,
  ) : async () {
    if (not invoicesV2.containsKey(invoiceNumber)) {
      Runtime.trap("Invoice not found");
    };
    let invoice : Invoice = {
      invoiceNumber;
      date;
      customerName;
      customerContact;
      customerAddress;
      lineItems;
      grandTotal;
      notes;
    };
    invoicesV2.remove(invoiceNumber);
    invoicesV2.add(invoiceNumber, invoice);
  };

  public query ({ caller }) func getInvoice(invoiceNumber : Nat) : async Invoice {
    switch (invoicesV2.get(invoiceNumber)) {
      case (null) { Runtime.trap("Invoice not found") };
      case (?invoice) { invoice };
    };
  };

  public query ({ caller }) func getAllInvoices() : async [Invoice] {
    invoicesV2.values().toArray().sort();
  };

  public shared ({ caller }) func deleteInvoice(invoiceNumber : Nat) : async () {
    if (not invoicesV2.containsKey(invoiceNumber)) {
      Runtime.trap("Invoice not found");
    };
    invoicesV2.remove(invoiceNumber);
  };
};
