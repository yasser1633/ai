"use client";

import React, { useState, useEffect } from 'react';
import CustomerList from '@/components/CustomerList';
import CustomerForm from '@/components/CustomerForm';
import PWAHeader from '@/components/PWAHeader';
import { db } from '@/lib/db';
import { Customer } from '@/lib/db';

const CustomersPage: React.FC = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadCustomers();
  }, []);

  const loadCustomers = async () => {
    setIsLoading(true);
    try {
      const allCustomers = await db.getAllCustomers();
      setCustomers(allCustomers);
    } catch (error) {
      console.error('Error loading customers:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = async (query: string) => {
    if (!query.trim()) {
      loadCustomers();
      return;
    }

    try {
      const results = await db.searchCustomers(query);
      setCustomers(results);
    } catch (error) {
      console.error('Error searching customers:', error);
    }
  };

  const handleAddSuccess = () => {
    setShowForm(false);
    loadCustomers();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">جاري التحميل...</div>
      </div>
    );
  }

  if (showForm) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4">
          <CustomerForm
            onSuccess={handleAddSuccess}
            onCancel={() => setShowForm(false)}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <PWAHeader />
        <CustomerList
          customers={customers}
          onAddCustomer={() => setShowForm(true)}
          onSearch={handleSearch}
        />
      </div>
    </div>
  );
};

export default CustomersPage;