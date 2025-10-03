"use client";

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Search, UserPlus, Eye, FileText, ChevronDown, ChevronRight } from 'lucide-react';
import { Customer } from '@/lib/db';
import { db } from '@/lib/db';
import { showError } from '@/utils/toast';

interface CustomerListProps {
  customers: Customer[];
  onAddCustomer: () => void;
  onSearch: (query: string) => void;
}

const CustomerList: React.FC<CustomerListProps> = ({ customers, onAddCustomer, onSearch }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [customerInvoices, setCustomerInvoices] = useState<Record<number, number>>({});
  const [expandedCustomer, setExpandedCustomer] = useState<number | null>(null);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      onSearch(searchQuery);
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [searchQuery, onSearch]);

  useEffect(() => {
    loadCustomerInvoices();
  }, [customers]);

  const loadCustomerInvoices = async () => {
    const invoicesMap: Record<number, number> = {};
    
    for (const customer of customers) {
      try {
        const invoices = await db.getInvoicesByCustomer(customer.id!);
        invoicesMap[customer.id!] = invoices.length;
      } catch (error) {
        console.error('Error loading invoices for customer:', customer.id, error);
        invoicesMap[customer.id!] = 0;
      }
    }
    
    setCustomerInvoices(invoicesMap);
  };

  const getInvoiceLink = (customerId: number) => {
    const invoiceCount = customerInvoices[customerId] || 0;
    return invoiceCount > 0 
      ? `/customers/${customerId}`
      : `/customers/${customerId}/invoices/new`;
  };

  const toggleCustomerDetails = (customerId: number) => {
    setExpandedCustomer(expandedCustomer === customerId ? null : customerId);
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <CardTitle>قائمة العملاء</CardTitle>
          <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
            <div className="relative">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="ابحث عن عميل..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4"
              />
            </div>
            <Button onClick={onAddCustomer} className="whitespace-nowrap">
              <UserPlus className="h-4 w-4 ml-2" />
              إضافة عميل
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {customers.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            {searchQuery ? 'لا توجد نتائج للبحث' : 'لا يوجد عملاء مسجلين بعد'}
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead></TableHead>
                <TableHead>الاسم</TableHead>
                <TableHead>البريد الإلكتروني</TableHead>
                <TableHead>رقم الهاتف</TableHead>
                <TableHead>عدد الفواتير</TableHead>
                <TableHead>الإجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {customers.map((customer) => (
                <React.Fragment key={customer.id}>
                  <TableRow className="cursor-pointer hover:bg-gray-50" onClick={() => toggleCustomerDetails(customer.id!)}>
                    <TableCell>
                      {expandedCustomer === customer.id ? (
                        <ChevronDown className="h-4 w-4" />
                      ) : (
                        <ChevronRight className="h-4 w-4" />
                      )}
                    </TableCell>
                    <TableCell className="font-medium">{customer.name}</TableCell>
                    <TableCell>{customer.email}</TableCell>
                    <TableCell>{customer.phone}</TableCell>
                    <TableCell>
                      {customerInvoices[customer.id!] || 0}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Link to={`/customers/${customer.id}`} onClick={(e) => e.stopPropagation()}>
                          <Button variant="outline" size="sm">
                            <Eye className="h-4 w-4 ml-2" />
                            التفاصيل
                          </Button>
                        </Link>
                        <Link to={getInvoiceLink(customer.id!)} onClick={(e) => e.stopPropagation()}>
                          <Button variant="secondary" size="sm">
                            <FileText className="h-4 w-4 ml-2" />
                            {customerInvoices[customer.id!] > 0 ? 'الفواتير' : 'إضافة فاتورة'}
                          </Button>
                        </Link>
                      </div>
                    </TableCell>
                  </TableRow>
                  
                  {expandedCustomer === customer.id && (
                    <TableRow className="bg-gray-50">
                      <TableCell colSpan={6}>
                        <div className="p-4">
                          <h4 className="font-semibold mb-2">معلومات العميل:</h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <p><strong>الاسم:</strong> {customer.name}</p>
                              <p><strong>البريد الإلكتروني:</strong> {customer.email}</p>
                            </div>
                            <div>
                              <p><strong>رقم الهاتف:</strong> {customer.phone}</p>
                              <p><strong>العنوان:</strong> {customer.address}</p>
                            </div>
                          </div>
                          <div className="flex gap-2 mt-4">
                            <Link to={`/customers/${customer.id}`}>
                              <Button variant="outline" size="sm">
                                <Eye className="h-4 w-4 ml-2" />
                                عرض التفاصيل الكاملة
                              </Button>
                            </Link>
                            <Link to={getInvoiceLink(customer.id!)}>
                              <Button variant="secondary" size="sm">
                                <FileText className="h-4 w-4 ml-2" />
                                {customerInvoices[customer.id!] > 0 ? 'إدارة الفواتير' : 'إضافة فاتورة جديدة'}
                              </Button>
                            </Link>
                          </div>
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </React.Fragment>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
};

export default CustomerList;