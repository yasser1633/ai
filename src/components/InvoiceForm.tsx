"use client";

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';
import { showSuccess, showError } from '@/utils/toast';
import { db, InvoiceItem } from '@/lib/db';

interface InvoiceItemForm {
  description: string;
  quantity: number;
  price: number;
  total: number;
}

const InvoiceForm: React.FC = () => {
  const { customerId, invoiceId } = useParams<{ customerId: string; invoiceId?: string }>();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [invoiceDate, setInvoiceDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState<InvoiceItemForm[]>([]);
  const [totalAmount, setTotalAmount] = useState(0);

  useEffect(() => {
    if (invoiceId) {
      loadInvoiceData();
      setIsEditing(true);
    }
    generateInvoiceNumber();
  }, [invoiceId]);

  useEffect(() => {
    calculateTotal();
  }, [items]);

  const generateInvoiceNumber = () => {
    const timestamp = Date.now();
    setInvoiceNumber(`INV-${timestamp}`);
  };

  const loadInvoiceData = async () => {
    try {
      const invoice = await db.getInvoice(Number(invoiceId));
      if (invoice) {
        setInvoiceNumber(invoice.invoiceNumber);
        setInvoiceDate(invoice.date.toISOString().split('T')[0]);
        setNotes(invoice.notes || '');
        setItems(invoice.items.map(item => ({
          description: item.description,
          quantity: item.quantity,
          price: item.price,
          total: item.total
        })));
      }
    } catch (error) {
      showError('حدث خطأ أثناء تحميل بيانات الفاتورة');
    }
  };

  const calculateTotal = () => {
    const total = items.reduce((sum, item) => sum + item.total, 0);
    setTotalAmount(total);
  };

  const addItem = () => {
    setItems([...items, { description: '', quantity: 1, price: 0, total: 0 }]);
  };

  const removeItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const updateItem = (index: number, field: keyof InvoiceItemForm, value: string | number) => {
    const newItems = [...items];
    newItems[index] = {
      ...newItems[index],
      [field]: value
    };

    if (field === 'quantity' || field === 'price') {
      const quantity = field === 'quantity' ? Number(value) : newItems[index].quantity;
      const price = field === 'price' ? Number(value) : newItems[index].price;
      newItems[index].total = quantity * price;
    }

    setItems(newItems);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const invoiceData = {
        customerId: Number(customerId),
        invoiceNumber,
        date: new Date(invoiceDate),
        totalAmount,
        notes: notes.trim() || undefined
      };

      const invoiceItems: Omit<InvoiceItem, 'id'>[] = items.map(item => ({
        description: item.description,
        quantity: item.quantity,
        price: item.price,
        total: item.total,
        invoiceId: 0 // This will be set by the database
      }));

      if (isEditing) {
        await db.updateInvoice(Number(invoiceId), invoiceData, invoiceItems);
        showSuccess('تم تحديث الفاتورة بنجاح');
      } else {
        await db.addInvoice(invoiceData, invoiceItems);
        showSuccess('تم إضافة الفاتورة بنجاح');
      }

      navigate(`/customers/${customerId}`);
    } catch (error) {
      showError('حدث خطأ أثناء حفظ الفاتورة');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <Button
          variant="outline"
          onClick={() => navigate(`/customers/${customerId}`)}
          className="mb-6"
        >
          <ArrowLeft className="h-4 w-4 ml-2" />
          العودة إلى العميل
        </Button>

        <Card className="w-full max-w-4xl mx-auto">
          <CardHeader>
            <CardTitle className="text-center">
              {isEditing ? 'تعديل الفاتورة' : 'إضافة فاتورة جديدة'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="invoiceNumber">رقم الفاتورة</Label>
                  <Input
                    id="invoiceNumber"
                    value={invoiceNumber}
                    onChange={(e) => setInvoiceNumber(e.target.value)}
                    required
                    placeholder="رقم الفاتورة"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="invoiceDate">تاريخ الفاتورة</Label>
                  <Input
                    id="invoiceDate"
                    type="date"
                    value={invoiceDate}
                    onChange={(e) => setInvoiceDate(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-4">
                  <Label>المواد والخدمات</Label>
                  <Button type="button" onClick={addItem} variant="outline" size="sm">
                    <Plus className="h-4 w-4 ml-2" />
                    إضافة مادة
                  </Button>
                </div>

                {items.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    لم يتم إضافة أي مواد بعد
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>الوصف</TableHead>
                        <TableHead>الكمية</TableHead>
                        <TableHead>السعر</TableHead>
                        <TableHead>الإجمالي</TableHead>
                        <TableHead>الإجراء</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {items.map((item, index) => (
                        <TableRow key={index}>
                          <TableCell>
                            <Input
                              value={item.description}
                              onChange={(e) => updateItem(index, 'description', e.target.value)}
                              placeholder="وصف المادة أو الخدمة"
                              required
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              min="1"
                              value={item.quantity}
                              onChange={(e) => updateItem(index, 'quantity', Number(e.target.value))}
                              required
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              min="0"
                              step="0.01"
                              value={item.price}
                              onChange={(e) => updateItem(index, 'price', Number(e.target.value))}
                              required
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              value={item.total.toLocaleString('ar-SA')}
                              readOnly
                              className="text-left"
                            />
                          </TableCell>
                          <TableCell>
                            <Button
                              type="button"
                              variant="destructive"
                              size="sm"
                              onClick={() => removeItem(index)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">ملاحظات</Label>
                <Textarea
                  id="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="ملاحظات إضافية..."
                  rows={3}
                />
              </div>

              <Card className="bg-muted">
                <CardContent className="pt-6">
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-semibold">المبلغ الإجمالي:</span>
                    <span className="text-2xl font-bold text-primary">
                      {totalAmount.toLocaleString('ar-SA')} ر.س
                    </span>
                  </div>
                </CardContent>
              </Card>

              <div className="flex gap-2 pt-4">
                <Button type="submit" className="flex-1" disabled={isLoading || items.length === 0}>
                  {isLoading ? 'جاري الحفظ...' : (isEditing ? 'تحديث الفاتورة' : 'حفظ الفاتورة')}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate(`/customers/${customerId}`)}
                  disabled={isLoading}
                >
                  إلغاء
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default InvoiceForm;