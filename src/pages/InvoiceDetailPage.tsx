"use client";

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ArrowLeft, Edit } from 'lucide-react';
import { db, Invoice, Customer } from '@/lib/db';
import { showError } from '@/utils/toast';

const InvoiceDetailPage: React.FC = () => {
  const { customerId, invoiceId } = useParams<{ customerId: string; invoiceId: string }>();
  const navigate = useNavigate();
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadInvoiceData();
  }, [invoiceId, customerId]);

  const loadInvoiceData = async () => {
    setIsLoading(true);
    try {
      const invoiceData = await db.getInvoice(Number(invoiceId));
      const customerData = await db.getCustomer(Number(customerId));
      setInvoice(invoiceData);
      setCustomer(customerData || null);
    } catch (error) {
      showError('حدث خطأ أثناء تحميل بيانات الفاتورة');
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

  if (!invoice || !customer) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">الفاتورة غير موجودة</h2>
          <Button onClick={() => navigate(`/customers/${customerId}`)}>
            العودة إلى العميل
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center mb-6">
          <Button
            variant="outline"
            onClick={() => navigate(`/customers/${customerId}`)}
          >
            <ArrowLeft className="h-4 w-4 ml-2" />
            العودة إلى العميل
          </Button>
          
          <Button
            onClick={() => navigate(`/customers/${customerId}/invoices/${invoiceId}/edit`)}
          >
            <Edit className="h-4 w-4 ml-2" />
            تعديل الفاتورة
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <Card>
            <CardHeader>
              <CardTitle>معلومات العميل</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <p><strong>الاسم:</strong> {customer.name}</p>
                <p><strong>البريد الإلكتروني:</strong> {customer.email}</p>
                <p><strong>رقم الهاتف:</strong> {customer.phone}</p>
                <p><strong>العنوان:</strong> {customer.address}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>معلومات الفاتورة</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <p><strong>رقم الفاتورة:</strong> {invoice.invoiceNumber}</p>
                <p><strong>التاريخ:</strong> {invoice.date.toLocaleDateString('ar-SA')}</p>
                <p><strong>المبلغ الإجمالي:</strong> {invoice.totalAmount.toLocaleString('ar-SA')} ر.س</p>
                {invoice.notes && (
                  <p><strong>ملاحظات:</strong> {invoice.notes}</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>المواد والخدمات</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>الوصف</TableHead>
                  <TableHead>الكمية</TableHead>
                  <TableHead>السعر</TableHead>
                  <TableHead>الإجمالي</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {invoice.items.map((item, index) => (
                  <TableRow key={index}>
                    <TableCell>{item.description}</TableCell>
                    <TableCell>{item.quantity}</TableCell>
                    <TableCell>{item.price.toLocaleString('ar-SA')} ر.س</TableCell>
                    <TableCell>{item.total.toLocaleString('ar-SA')} ر.س</TableCell>
                  </TableRow>
                ))}
                <TableRow className="font-bold">
                  <TableCell colSpan={3} className="text-right">المجموع:</TableCell>
                  <TableCell>{invoice.totalAmount.toLocaleString('ar-SA')} ر.س</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default InvoiceDetailPage;