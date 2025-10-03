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

interface MyDB extends DBSchema {
  customers: {
    key: number;
    value: Customer;
    indexes: { 'by-name': string; 'by-email': string };
  };
}

class Database {
  private db: IDBPDatabase<MyDB> | null = null;

  async init() {
    this.db = await openDB<MyDB>('CustomerDB', 1, {
      upgrade(db) {
        const customerStore = db.createObjectStore('customers', {
          keyPath: 'id',
          autoIncrement: true,
        });
        customerStore.createIndex('by-name', 'name');
        customerStore.createIndex('by-email', 'email');
      },
    });
  }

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
}

export const db = new Database();
export type { Customer };