"use client";

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Search, UserPlus, Eye, FileText, ChevronDown, ChevronRight, Mail, Phone, MapPin, Calendar } from 'lucide-react';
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
  const [isLoadingInvoices, setIsLoadingInvoices] = useState(false);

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
    setIsLoadingInvoices(true);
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
    setIsLoadingInvoices(false);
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

  const getInvoiceBadgeVariant = (count: number) => {
    if (count === 0) return 'secondary';
    if (count <= 5) return 'default';
    return 'destructive';
  };

  return (
    <Card className="w-full">
      <CardHeader className="bg-gradient-to-r from-blue-50 to-gray-50">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <CardTitle className="text-2xl text-gray-800">قائمة العملاء</CardTitle>
            <p className="text-sm text-gray-600 mt-1">إدارة قاعدة عملائك بسهولة وكفاءة</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
            <div className="relative">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="ابحث بالاسم، البريد الإلكتروني أو رقم الهاتف..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 w-full sm:w-64 bg-white"
              />
            </div>
            <Button onClick={onAddCustomer} className="whitespace-nowrap bg-blue-600 hover:bg-blue-700">
              <UserPlus className="h-4 w-4 ml-2" />
              إضافة عميل جديد
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        {customers.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <div className="text-4xl mb-2">📋</div>
            <h3 className="text-lg font-medium mb-2">
              {searchQuery ? 'لا توجد نتائج للبحث' : 'لا يوجد عملاء مسجلين بعد'}
            </h3>
            <p className="text-sm text-gray-400 mb-4">
              {searchQuery ? 'جرب مصطلحات بحث مختلفة' : 'ابدأ بإضافة عميلك الأول'}
            </p>
            {!searchQuery && (
              <Button onClick={onAddCustomer} className="bg-blue-600 hover:bg-blue-700">
                <UserPlus className="h-4 w-4 ml-2" />
                إضافة أول عميل
              </Button>
            )}
          </div>
        ) : (
          <div className="overflow-hidden">
            <Table>
              <TableHeader className="bg-gray-50">
                <TableRow>
                  <TableHead className="w-12"></TableHead>
                  <TableHead className="font-semibold text-gray-700">العميل</TableHead>
                  <TableHead className="font-semibold text-gray-700">معلومات الاتصال</TableHead>
                  <TableHead className="font-semibold text-gray-700 text-center">الفواتير</TableHead>
                  <TableHead className="font-semibold text-gray-700 text-center">الإجراءات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {customers.map((customer) => (
                  <React.Fragment key={customer.id}>
                    <TableRow 
                      className={`cursor-pointer transition-colors hover:bg-blue-50 ${
                        expandedCustomer === customer.id ? 'bg-blue-50' : ''
                      }`}
                      onClick={() => toggleCustomerDetails(customer.id!)}
                    >
                      <TableCell>
                        <div className="flex items-center justify-center">
                          {expandedCustomer === customer.id ? (
                            <ChevronDown className="h-4 w-4 text-blue-600" />
                          ) : (
                            <ChevronRight className="h-4 w-4 text-gray-400" />
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                            {customer.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="font-medium text-gray-900">{customer.name}</div>
                            <div className="text-sm text-gray-500">{customer.address}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-sm">
                            <Mail className="h-3 w-3 text-gray-400" />
                            <span className="text-gray-600">{customer.email}</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm">
                            <Phone className="h-3 w-3 text-gray-400" />
                            <span className="text-gray-600">{customer.phone}</span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex justify-center">
                          <Badge 
                            variant={getInvoiceBadgeVariant(customerInvoices[customer.id!] || 0)}
                            className="px-3 py-1"
                          >
                            {isLoadingInvoices ? (
                              <div className="animate-pulse">...</div>
                            ) : (
                              `${customerInvoices[customer.id!] || 0} فاتورة`
                            )}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2 justify-center">
                          <Link to={`/customers/${customer.id}`} onClick={(e) => e.stopPropagation()}>
                            <Button variant="outline" size="sm" className="gap-1">
                              <Eye className="h-3 w-3" />
                              التفاصيل
                            </Button>
                          </Link>
                          <Link to={getInvoiceLink(customer.id!)} onClick={(e) => e.stopPropagation()}>
                            <Button variant="secondary" size="sm" className="gap-1">
                              <FileText className="h-3 w-3" />
                              {customerInvoices[customer.id!] > 0 ? 'الفواتير' : 'إضافة'}
                            </Button>
                          </Link>
                        </div>
                      </TableCell>
                    </TableRow>
                    
                    {expandedCustomer === customer.id && (
                      <TableRow className="bg-blue-50">
                        <TableCell colSpan={5}>
                          <div className="p-4 bg-white rounded-lg border border-blue-200 shadow-sm">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-4">
                              <div className="space-y-2">
                                <div className="flex items-center gap-2 text-sm text-gray-500">
                                  <div className="w-5 h-5 bg-blue-100 rounded-full flex items-center justify-center">
                                    <span className="text-blue-600 font-semibold">ال</span>
                                  </div>
                                  الاسم الكامل
                                </div>
                                <p className="font-medium text-gray-900">{customer.name}</p>
                              </div>
                              
                              <div className="space-y-2">
                                <div className="flex items-center gap-2 text-sm text-gray-500">
                                  <Mail className="h-4 w-4 text-blue-400" />
                                  البريد الإلكتروني
                                </div>
                                <p className="text-gray-900">{customer.email}</p>
                              </div>
                              
                              <div className="space-y-2">
                                <div className="flex items-center gap-2 text-sm text-gray-500">
                                  <Phone className="h-4 w-4 text-blue-400" />
                                  رقم الهاتف
                                </div>
                                <p className="text-gray-900">{customer.phone}</p>
                              </div>
                              
                              <div className="space-y-2">
                                <div className="flex items-center gap-2 text-sm text-gray-500">
                                  <Calendar className="h-4 w-4 text-blue-400" />
                                  تاريخ الإضافة
                                </div>
                                <p className="text-gray-900">
                                  {customer.createdAt.toLocaleDateString('ar-SA', {
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric'
                                  })}
                                </p>
                              </div>
                            </div>
                            
                            <div className="mb-4">
                              <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                                <MapPin className="h-4 w-4 text-blue-400" />
                                العنوان
                              </div>
                              <p className="text-gray-900 bg-gray-50 p-3 rounded-md border">
                                {customer.address}
                              </p>
                            </div>
                            
                            <div className="flex gap-3 pt-4 border-t border-gray-200">
                              <Link to={`/customers/${customer.id}`}>
                                <Button variant="default" size="sm" className="gap-2">
                                  <Eye className="h-4 w-4" />
                                  عرض الملف الكامل
                                </Button>
                              </Link>
                              <Link to={getInvoiceLink(customer.id!)}>
                                <Button variant="secondary" size="sm" className="gap-2">
                                  <FileText className="h-4 w-4" />
                                  {customerInvoices[customer.id!] > 0 ? 'إدارة الفواتير' : 'إنشاء فاتورة جديدة'}
                                </Button>
                              </Link>
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => setExpandedCustomer(null)}
                              >
                                إخفاء التفاصيل
                              </Button>
                            </div>
                          </div>
                        </TableCell>
                      </TableRow>
                    )}
                  </React.Fragment>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default CustomerList;