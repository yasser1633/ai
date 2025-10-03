"use client";

import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ArrowLeft, FileText, Plus, Edit } from 'lucide-react';
import { db, Customer, Invoice } from '@/lib/db';
import { showError } from '@/utils/toast';

const CustomerDetailPage: React.FC = () => {
  const { customerId } = useParams<{ customerId: string }>();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadCustomerData();
  }, [customerId]);

  const loadCustomerData = async () => {
    setIsLoading(true);
    try {
      const customerData = await db.getCustomer(Number(customerId));
      const customerInvoices = await db.getInvoicesByCustomer(Number(customerId));
      setCustomer(customerData || null);
      setInvoices(customerInvoices);
    } catch (error) {
      showError('حدث خطأ أثناء تحميل بيانات العميل');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">جاري التحميل...</div>
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">العميل غير موجود</h2>
          <Link to="/customers">
            <Button>العودة إلى قائمة العملاء</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="mb-6">
          <Link to="/customers">
            <Button variant="outline" className="mb-4">
              <ArrowLeft className="h-4 w-4 ml-2" />
              العودة إلى العملاء
            </Button>
          </Link>
          
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>معلومات العميل</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h3 className="font-semibold">الاسم:</h3>
                  <p>{customer.name}</p>
                </div>
                <div>
                  <h3 className="font-semibold">البريد الإلكتروني:</h3>
                  <p>{customer.email}</p>
                </div>
                <div>
                  <h3 className="font-semibold">رقم الهاتف:</h3>
                  <p>{customer.phone}</p>
                </div>
                <div>
                  <h3 className="font-semibold">العنوان:</h3>
                  <p>{customer.address}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>فواتير العميل</CardTitle>
              <Link to={`/customers/${customerId}/invoices/new`}>
                <Button>
                  <Plus className="h-4 w-4 ml-2" />
                  إضافة فاتورة
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              {invoices.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  لا توجد فواتير لهذا العميل
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>رقم الفاتورة</TableHead>
                      <TableHead>التاريخ</TableHead>
                      <TableHead>المبلغ الإجمالي</TableHead>
                      <TableHead>الإجراءات</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {invoices.map((invoice) => (
                      <TableRow key={invoice.id}>
                        <TableCell>{invoice.invoiceNumber}</TableCell>
                        <TableCell>
                          {invoice.date.toLocaleDateString('ar-SA')}
                        </TableCell>
                        <TableCell>
                          {invoice.totalAmount.toLocaleString('ar-SA')} ر.س
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Link to={`/customers/${customerId}/invoices/${invoice.id}`}>
                              <Button variant="outline" size="sm">
                                <FileText className="h-4 w-4 ml-2" />
                                عرض التفاصيل
                              </Button>
                            </Link>
                            <Link to={`/customers/${customerId}/invoices/${invoice.id}/edit`}>
                              <Button variant="secondary" size="sm">
                                <Edit className="h-4 w-4 ml-2" />
                                تعديل
                              </Button>
                            </Link>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default CustomerDetailPage;