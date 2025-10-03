"use client";

import { openDB, DBSchema, IDBPDatabase } from 'idb';

interface Customer {
  id?: number;
  name: string;
  email: string;
  phone: string;
  address: string;
  createdAt: Date;
}

interface InvoiceItem {
  id?: number;
  invoiceId: number;
  description: string;
  quantity: number;
  price: number;
  total: number;
}

interface Invoice {
  id?: number;
  customerId: number;
  invoiceNumber: string;
  date: Date;
  totalAmount: number;
  notes?: string;
  createdAt: Date;
  items: InvoiceItem[];
}

interface InvoiceWithoutItems {
  id?: number;
  customerId: number;
  invoiceNumber: string;
  date: Date;
  totalAmount: number;
  notes?: string;
  createdAt: Date;
}

interface MyDB extends DBSchema {
  customers: {
    key: number;
    value: Customer;
    indexes: { 'by-name': string; 'by-email': string };
  };
  invoices: {
    key: number;
    value: InvoiceWithoutItems;
    indexes: { 'by-customer': number; 'by-date': Date };
  };
  invoiceItems: {
    key: number;
    value: InvoiceItem;
    indexes: { 'by-invoice': number };
  };
}

class Database {
  private db: IDBPDatabase<MyDB> | null = null;

  async init() {
    this.db = await openDB<MyDB>('CustomerDB', 2, {
      upgrade(db, oldVersion) {
        if (oldVersion < 1) {
          const customerStore = db.createObjectStore('customers', {
            keyPath: 'id',
            autoIncrement: true,
          });
          customerStore.createIndex('by-name', 'name');
          customerStore.createIndex('by-email', 'email');
        }
        
        if (oldVersion < 2) {
          const invoiceStore = db.createObjectStore('invoices', {
            keyPath: 'id',
            autoIncrement: true,
          });
          invoiceStore.createIndex('by-customer', 'customerId');
          invoiceStore.createIndex('by-date', 'date');

          const invoiceItemStore = db.createObjectStore('invoiceItems', {
            keyPath: 'id',
            autoIncrement: true,
          });
          invoiceItemStore.createIndex('by-invoice', 'invoiceId');
        }
      },
    });
  }

  // Customer methods
  async addCustomer(customer: Omit<Customer, 'id' | 'createdAt'>) {
    if (!this.db) await this.init();
    return this.db!.add('customers', {
      ...customer,
      createdAt: new Date(),
    });
  }

  async getAllCustomers() {
    if (!this.db) await this.init();
    return this.db!.getAll('customers');
  }

  async getCustomer(id: number) {
    if (!this.db) await this.init();
    return this.db!.get('customers', id);
  }

  async searchCustomers(query: string) {
    if (!this.db) await this.init();
    const allCustomers = await this.getAllCustomers();
    return allCustomers.filter(customer =>
      customer.name.toLowerCase().includes(query.toLowerCase()) ||
      customer.email.toLowerCase().includes(query.toLowerCase()) ||
      customer.phone.includes(query)
    );
  }

  async deleteCustomer(id: number) {
    if (!this.db) await this.init();
    return this.db!.delete('customers', id);
  }

  // Invoice methods
  async addInvoice(invoice: Omit<InvoiceWithoutItems, 'id' | 'createdAt'>, items: Omit<InvoiceItem, 'id'>[]) {
    if (!this.db) await this.init();
    
    const tx = this.db!.transaction(['invoices', 'invoiceItems'], 'readwrite');
    const invoiceId = await tx.objectStore('invoices').add({
      ...invoice,
      createdAt: new Date(),
    });

    for (const item of items) {
      await tx.objectStore('invoiceItems').add({
        ...item,
        invoiceId: Number(invoiceId),
      });
    }

    await tx.done;
    return invoiceId;
  }

  async getInvoicesByCustomer(customerId: number) {
    if (!this.db) await this.init();
    const invoices = await this.db!.getAllFromIndex('invoices', 'by-customer', customerId);
    
    const invoicesWithItems: Invoice[] = [];
    for (const invoice of invoices) {
      const items = await this.getInvoiceItems(invoice.id!);
      invoicesWithItems.push({
        ...invoice,
        items
      });
    }
    
    return invoicesWithItems;
  }

  async getInvoice(id: number) {
    if (!this.db) await this.init();
    const invoice = await this.db!.get('invoices', id);
    if (invoice) {
      const items = await this.getInvoiceItems(id);
      return {
        ...invoice,
        items
      } as Invoice;
    }
    return null;
  }

  async getInvoiceItems(invoiceId: number) {
    if (!this.db) await this.init();
    return this.db!.getAllFromIndex('invoiceItems', 'by-invoice', invoiceId);
  }

  async updateInvoice(invoiceId: number, updates: Partial<InvoiceWithoutItems>, items: Omit<InvoiceItem, 'id'>[]) {
    if (!this.db) await this.init();
    
    const tx = this.db!.transaction(['invoices', 'invoiceItems'], 'readwrite');
    
    // Update invoice
    const invoice = await tx.objectStore('invoices').get(invoiceId);
    if (invoice) {
      await tx.objectStore('invoices').put({
        ...invoice,
        ...updates,
        id: invoiceId,
      });
    }

    // Delete existing items
    const existingItems = await tx.objectStore('invoiceItems').index('by-invoice').getAll(invoiceId);
    for (const item of existingItems) {
      await tx.objectStore('invoiceItems').delete(item.id!);
    }

    // Add new items
    for (const item of items) {
      await tx.objectStore('invoiceItems').add({
        ...item,
        invoiceId,
      });
    }

    await tx.done;
  }

  async deleteInvoice(id: number) {
    if (!this.db) await this.init();
    
    const tx = this.db!.transaction(['invoices', 'invoiceItems'], 'readwrite');
    
    // Delete invoice items first
    const items = await tx.objectStore('invoiceItems').index('by-invoice').getAll(id);
    for (const item of items) {
      await tx.objectStore('invoiceItems').delete(item.id!);
    }
    
    // Delete invoice
    await tx.objectStore('invoices').delete(id);
    
    await tx.done;
  }
}

export const db = new Database();
export type { Customer, Invoice, InvoiceItem, InvoiceWithoutItems };