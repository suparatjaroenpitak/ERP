import React, { useMemo } from 'react';
import { useForm, useFieldArray, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslation } from 'react-i18next';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { Textarea } from '../ui/Textarea';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import {
  Plus,
  Trash2,
  Receipt,
  Building2,
  Calendar,
  FileText,
  Calculator,
  CreditCard,
  Percent,
  DollarSign,
  Hash,
} from 'lucide-react';

// Validation Schema
const invoiceLineSchema = z.object({
  itemId: z.string().optional(),
  itemCode: z.string().optional(),
  description: z.string().min(1, 'Description is required'),
  quantity: z.number().min(0.01, 'Quantity must be greater than 0'),
  unit: z.string().min(1, 'Unit is required'),
  unitPrice: z.number().min(0, 'Unit price must be positive'),
  discountPercent: z.number().min(0).max(100).default(0),
  taxRate: z.number().min(0).max(100).default(7),
  accountId: z.string().optional(),
});

const invoiceSchema = z.object({
  invoiceNumber: z.string().min(1, 'Invoice number is required'),
  invoiceType: z.enum(['sales', 'service', 'debit_note', 'credit_note']),
  invoiceDate: z.string().min(1, 'Invoice date is required'),
  dueDate: z.string().min(1, 'Due date is required'),
  
  // Customer
  customerId: z.string().min(1, 'Customer is required'),
  customerName: z.string().optional(),
  customerTaxId: z.string().optional(),
  customerAddress: z.string().optional(),
  
  // Reference
  referenceType: z.enum(['sales_order', 'quotation', 'delivery_order', 'manual']).optional(),
  referenceNumber: z.string().optional(),
  
  // Payment
  paymentTerms: z.string().optional(),
  currency: z.string().default('THB'),
  exchangeRate: z.number().default(1),
  
  // Lines
  lines: z.array(invoiceLineSchema).min(1, 'At least one item is required'),
  
  // Additional charges
  shippingCost: z.number().min(0).default(0),
  adjustmentAmount: z.number().default(0),
  
  // Withholding tax
  withholdingTaxRate: z.number().min(0).max(100).default(0),
  withholdingTaxAmount: z.number().min(0).default(0),
  
  // Status
  status: z.enum(['draft', 'pending', 'sent', 'partial', 'paid', 'overdue', 'cancelled', 'void']).default('draft'),
  
  // Notes
  notes: z.string().optional(),
  internalNotes: z.string().optional(),
  termsAndConditions: z.string().optional(),
});

type InvoiceFormData = z.infer<typeof invoiceSchema>;

interface Customer {
  id: string;
  code: string;
  name: string;
  taxId?: string;
  address?: string;
}

interface Item {
  id: string;
  code: string;
  name: string;
  unit: string;
  price: number;
}

interface Account {
  id: string;
  code: string;
  name: string;
}

interface InvoiceFormProps {
  initialData?: Partial<InvoiceFormData>;
  customers: Customer[];
  items: Item[];
  accounts: Account[];
  onSubmit: (data: InvoiceFormData) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

const invoiceTypeOptions = [
  { value: 'sales', label: 'Sales Invoice / ใบแจ้งหนี้' },
  { value: 'service', label: 'Service Invoice / ใบแจ้งหนี้บริการ' },
  { value: 'debit_note', label: 'Debit Note / ใบเพิ่มหนี้' },
  { value: 'credit_note', label: 'Credit Note / ใบลดหนี้' },
];

export const InvoiceForm: React.FC<InvoiceFormProps> = ({
  initialData,
  customers,
  items,
  accounts,
  onSubmit,
  onCancel,
  isLoading = false,
}) => {
  const { t, i18n } = useTranslation();
  const today = new Date().toISOString().split('T')[0];
  
  // Default due date 30 days from now
  const defaultDueDate = new Date();
  defaultDueDate.setDate(defaultDueDate.getDate() + 30);

  const {
    register,
    handleSubmit,
    watch,
    control,
    setValue,
    formState: { errors },
  } = useForm<InvoiceFormData>({
    resolver: zodResolver(invoiceSchema),
    defaultValues: {
      invoiceNumber: '',
      invoiceType: 'sales',
      invoiceDate: today,
      dueDate: defaultDueDate.toISOString().split('T')[0],
      customerId: '',
      customerName: '',
      customerTaxId: '',
      customerAddress: '',
      referenceType: undefined,
      referenceNumber: '',
      paymentTerms: 'net30',
      currency: 'THB',
      exchangeRate: 1,
      lines: [
        {
          description: '',
          quantity: 1,
          unit: '',
          unitPrice: 0,
          discountPercent: 0,
          taxRate: 7,
        },
      ],
      shippingCost: 0,
      adjustmentAmount: 0,
      withholdingTaxRate: 0,
      withholdingTaxAmount: 0,
      status: 'draft',
      notes: '',
      internalNotes: '',
      termsAndConditions: '',
      ...initialData,
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'lines',
  });

  const watchLines = watch('lines');
  const watchShippingCost = watch('shippingCost');
  const watchAdjustment = watch('adjustmentAmount');
  const watchWithholdingRate = watch('withholdingTaxRate');
  const invoiceType = watch('invoiceType');

  // Calculate totals
  const totals = useMemo(() => {
    let subtotal = 0;
    let totalDiscount = 0;
    let totalTax = 0;

    watchLines.forEach((line) => {
      const lineTotal = line.quantity * line.unitPrice;
      const discount = lineTotal * (line.discountPercent / 100);
      const afterDiscount = lineTotal - discount;
      const tax = afterDiscount * (line.taxRate / 100);

      subtotal += lineTotal;
      totalDiscount += discount;
      totalTax += tax;
    });

    const netAmount = subtotal - totalDiscount;
    const beforeWithholding = netAmount + totalTax + (watchShippingCost || 0) + (watchAdjustment || 0);
    const withholdingTax = netAmount * ((watchWithholdingRate || 0) / 100);
    const grandTotal = beforeWithholding - withholdingTax;

    return {
      subtotal,
      totalDiscount,
      netAmount,
      totalTax,
      shippingCost: watchShippingCost || 0,
      adjustment: watchAdjustment || 0,
      withholdingTax,
      grandTotal,
    };
  }, [watchLines, watchShippingCost, watchAdjustment, watchWithholdingRate]);

  // Update withholding amount when rate changes
  React.useEffect(() => {
    const amount = totals.netAmount * ((watchWithholdingRate || 0) / 100);
    setValue('withholdingTaxAmount', amount);
  }, [watchWithholdingRate, totals.netAmount, setValue]);

  const handleAddLine = () => {
    append({
      description: '',
      quantity: 1,
      unit: '',
      unitPrice: 0,
      discountPercent: 0,
      taxRate: 7,
    });
  };

  const handleCustomerChange = (customerId: string) => {
    const customer = customers.find((c) => c.id === customerId);
    if (customer) {
      setValue('customerName', customer.name);
      setValue('customerTaxId', customer.taxId || '');
      setValue('customerAddress', customer.address || '');
    }
  };

  const handleItemChange = (index: number, itemId: string) => {
    const item = items.find((i) => i.id === itemId);
    if (item) {
      setValue(`lines.${index}.itemCode`, item.code);
      setValue(`lines.${index}.description`, item.name);
      setValue(`lines.${index}.unit`, item.unit);
      setValue(`lines.${index}.unitPrice`, item.price);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('th-TH', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Invoice Header */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <Receipt className="w-5 h-5 text-primary-600" />
          Invoice Information
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Invoice Number *
            </label>
            <div className="relative">
              <Hash className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                {...register('invoiceNumber')}
                className="pl-10"
                placeholder="e.g., INV-2024-001"
                error={errors.invoiceNumber?.message}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Invoice Type *
            </label>
            <Select {...register('invoiceType')}>
              {invoiceTypeOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Invoice Date *
            </label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                type="date"
                {...register('invoiceDate')}
                className="pl-10"
                error={errors.invoiceDate?.message}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Due Date *
            </label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                type="date"
                {...register('dueDate')}
                className="pl-10"
                error={errors.dueDate?.message}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Reference Type
            </label>
            <Select {...register('referenceType')}>
              <option value="">No Reference</option>
              <option value="sales_order">Sales Order</option>
              <option value="quotation">Quotation</option>
              <option value="delivery_order">Delivery Order</option>
              <option value="manual">Manual Entry</option>
            </Select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Reference Number
            </label>
            <Input
              {...register('referenceNumber')}
              placeholder="e.g., SO-2024-001"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Status
            </label>
            <Select {...register('status')}>
              <option value="draft">Draft / ร่าง</option>
              <option value="pending">Pending / รอดำเนินการ</option>
              <option value="sent">Sent / ส่งแล้ว</option>
              <option value="partial">Partial Payment / ชำระบางส่วน</option>
              <option value="paid">Paid / ชำระแล้ว</option>
              <option value="overdue">Overdue / เกินกำหนด</option>
              <option value="cancelled">Cancelled / ยกเลิก</option>
              <option value="void">Void / ยกเลิก (Void)</option>
            </Select>
          </div>
        </div>
      </Card>

      {/* Customer Information */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <Building2 className="w-5 h-5 text-primary-600" />
          Customer Information
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Customer *
            </label>
            <Controller
              name="customerId"
              control={control}
              render={({ field }) => (
                <Select
                  {...field}
                  onChange={(e) => {
                    field.onChange(e);
                    handleCustomerChange(e.target.value);
                  }}
                >
                  <option value="">Select Customer</option>
                  {customers.map((customer) => (
                    <option key={customer.id} value={customer.id}>
                      {customer.code} - {customer.name}
                    </option>
                  ))}
                </Select>
              )}
            />
            {errors.customerId && (
              <p className="text-sm text-red-500 mt-1">{errors.customerId.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Tax ID
            </label>
            <Input
              {...register('customerTaxId')}
              placeholder="Customer tax ID"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Customer Address
            </label>
            <Textarea
              {...register('customerAddress')}
              placeholder="Billing address"
              rows={2}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Currency
            </label>
            <Select {...register('currency')}>
              <option value="THB">THB - Thai Baht</option>
              <option value="USD">USD - US Dollar</option>
              <option value="EUR">EUR - Euro</option>
              <option value="JPY">JPY - Japanese Yen</option>
            </Select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Payment Terms
            </label>
            <Select {...register('paymentTerms')}>
              <option value="immediate">Immediate / จ่ายทันที</option>
              <option value="net7">Net 7 Days</option>
              <option value="net15">Net 15 Days</option>
              <option value="net30">Net 30 Days</option>
              <option value="net45">Net 45 Days</option>
              <option value="net60">Net 60 Days</option>
            </Select>
          </div>
        </div>
      </Card>

      {/* Invoice Lines */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            <FileText className="w-5 h-5 text-primary-600" />
            Invoice Items
          </h3>
          <Button type="button" variant="outline" size="sm" onClick={handleAddLine}>
            <Plus className="w-4 h-4 mr-1" />
            Add Item
          </Button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px]">
            <thead>
              <tr className="text-left text-sm font-medium text-gray-500 dark:text-gray-400 border-b border-gray-200 dark:border-gray-700">
                <th className="pb-3 pr-4">#</th>
                <th className="pb-3 pr-4 w-48">Item</th>
                <th className="pb-3 pr-4">Description</th>
                <th className="pb-3 pr-4 text-right">Qty</th>
                <th className="pb-3 pr-4">Unit</th>
                <th className="pb-3 pr-4 text-right">Price</th>
                <th className="pb-3 pr-4 text-right">Disc %</th>
                <th className="pb-3 pr-4 text-right">VAT %</th>
                <th className="pb-3 pr-4 text-right">Amount</th>
                <th className="pb-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {fields.map((field, index) => {
                const lineTotal =
                  (watchLines[index]?.quantity || 0) * (watchLines[index]?.unitPrice || 0);
                const discount = lineTotal * ((watchLines[index]?.discountPercent || 0) / 100);
                const afterDiscount = lineTotal - discount;
                const amount =
                  afterDiscount + afterDiscount * ((watchLines[index]?.taxRate || 0) / 100);

                return (
                  <tr key={field.id}>
                    <td className="py-3 pr-4 text-sm text-gray-500">{index + 1}</td>
                    <td className="py-3 pr-4">
                      <Controller
                        name={`lines.${index}.itemId`}
                        control={control}
                        render={({ field: itemField }) => (
                          <Select
                            {...itemField}
                            onChange={(e) => {
                              itemField.onChange(e);
                              handleItemChange(index, e.target.value);
                            }}
                            className="w-full"
                          >
                            <option value="">Select Item</option>
                            {items.map((item) => (
                              <option key={item.id} value={item.id}>
                                {item.code}
                              </option>
                            ))}
                          </Select>
                        )}
                      />
                    </td>
                    <td className="py-3 pr-4">
                      <Input
                        {...register(`lines.${index}.description`)}
                        placeholder="Description"
                        className="min-w-[150px]"
                      />
                    </td>
                    <td className="py-3 pr-4">
                      <Controller
                        name={`lines.${index}.quantity`}
                        control={control}
                        render={({ field }) => (
                          <Input
                            type="number"
                            {...field}
                            onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                            className="w-20 text-right"
                            min="0.01"
                            step="0.01"
                          />
                        )}
                      />
                    </td>
                    <td className="py-3 pr-4">
                      <Input
                        {...register(`lines.${index}.unit`)}
                        className="w-16"
                        placeholder="Unit"
                      />
                    </td>
                    <td className="py-3 pr-4">
                      <Controller
                        name={`lines.${index}.unitPrice`}
                        control={control}
                        render={({ field }) => (
                          <Input
                            type="number"
                            {...field}
                            onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                            className="w-28 text-right"
                            min="0"
                            step="0.01"
                          />
                        )}
                      />
                    </td>
                    <td className="py-3 pr-4">
                      <Controller
                        name={`lines.${index}.discountPercent`}
                        control={control}
                        render={({ field }) => (
                          <Input
                            type="number"
                            {...field}
                            onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                            className="w-16 text-right"
                            min="0"
                            max="100"
                          />
                        )}
                      />
                    </td>
                    <td className="py-3 pr-4">
                      <Controller
                        name={`lines.${index}.taxRate`}
                        control={control}
                        render={({ field }) => (
                          <Input
                            type="number"
                            {...field}
                            onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                            className="w-16 text-right"
                            min="0"
                            max="100"
                          />
                        )}
                      />
                    </td>
                    <td className="py-3 pr-4 text-right font-medium text-gray-900 dark:text-white whitespace-nowrap">
                      {formatCurrency(amount)}
                    </td>
                    <td className="py-3">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => remove(index)}
                        disabled={fields.length === 1}
                        className="text-red-500 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {errors.lines?.message && (
          <p className="text-sm text-red-500 mt-2">{errors.lines.message}</p>
        )}
      </Card>

      {/* Summary & Notes */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <Calculator className="w-5 h-5 text-primary-600" />
          Summary
        </h3>
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Notes */}
          <div className="flex-1 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Notes to Customer
              </label>
              <Textarea
                {...register('notes')}
                placeholder="Notes that will appear on the invoice..."
                rows={3}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Terms & Conditions
              </label>
              <Textarea
                {...register('termsAndConditions')}
                placeholder="Payment terms and conditions..."
                rows={3}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Internal Notes
              </label>
              <Textarea
                {...register('internalNotes')}
                placeholder="Internal notes (not visible to customer)..."
                rows={2}
              />
            </div>
          </div>

          {/* Totals */}
          <div className="lg:w-96 bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">Subtotal:</span>
                <span className="font-medium">{formatCurrency(totals.subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">Discount:</span>
                <span className="text-red-600">-{formatCurrency(totals.totalDiscount)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">Net Amount:</span>
                <span className="font-medium">{formatCurrency(totals.netAmount)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">VAT:</span>
                <span className="font-medium">{formatCurrency(totals.totalTax)}</span>
              </div>

              {/* Additional fields */}
              <div className="border-t border-gray-200 dark:border-gray-700 pt-3 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Shipping:</span>
                  <Controller
                    name="shippingCost"
                    control={control}
                    render={({ field }) => (
                      <Input
                        type="number"
                        {...field}
                        onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                        className="w-28 text-right"
                        min="0"
                        step="0.01"
                      />
                    )}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Adjustment:</span>
                  <Controller
                    name="adjustmentAmount"
                    control={control}
                    render={({ field }) => (
                      <Input
                        type="number"
                        {...field}
                        onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                        className="w-28 text-right"
                        step="0.01"
                      />
                    )}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Withholding Tax %:</span>
                  <Controller
                    name="withholdingTaxRate"
                    control={control}
                    render={({ field }) => (
                      <Input
                        type="number"
                        {...field}
                        onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                        className="w-28 text-right"
                        min="0"
                        max="10"
                        step="0.5"
                      />
                    )}
                  />
                </div>
                {totals.withholdingTax > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">Withholding Tax:</span>
                    <span className="text-red-600">-{formatCurrency(totals.withholdingTax)}</span>
                  </div>
                )}
              </div>

              <div className="border-t border-gray-200 dark:border-gray-700 pt-3">
                <div className="flex justify-between">
                  <span className="font-semibold text-gray-900 dark:text-white">Grand Total:</span>
                  <span className="text-xl font-bold text-primary-600">
                    {formatCurrency(totals.grandTotal)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Form Actions */}
      <div className="flex items-center justify-end gap-3 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" variant="outline">
          Save as Draft
        </Button>
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Saving...' : initialData ? 'Update Invoice' : 'Create Invoice'}
        </Button>
      </div>
    </form>
  );
};

export default InvoiceForm;
