import React, { useState } from 'react';
import { useForm, Controller, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslation } from 'react-i18next';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { Textarea } from '../ui/Textarea';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { cn, formatCurrency } from '../../lib/utils';
import {
  ShoppingCart,
  User,
  Calendar,
  Package,
  DollarSign,
  FileText,
  Plus,
  Trash2,
  Truck,
  CreditCard,
  Calculator,
  Percent,
} from 'lucide-react';

// Validation Schema
const salesOrderSchema = z.object({
  orderNumber: z.string().min(1, 'Order number is required'),
  orderDate: z.string().min(1, 'Order date is required'),
  expectedDeliveryDate: z.string().optional(),
  status: z.enum(['draft', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled']).default('draft'),
  // Customer Info
  customerId: z.string().min(1, 'Customer is required'),
  customerCode: z.string().optional(),
  customerName: z.string().optional(),
  contactPerson: z.string().optional(),
  contactEmail: z.string().optional(),
  contactPhone: z.string().optional(),
  // Shipping
  shippingAddress: z.string().optional(),
  shippingCity: z.string().optional(),
  shippingPostalCode: z.string().optional(),
  shippingCountry: z.string().optional(),
  shippingMethod: z.string().optional(),
  // Order Lines
  orderLines: z.array(z.object({
    lineNo: z.number(),
    itemId: z.string(),
    itemCode: z.string(),
    itemName: z.string(),
    description: z.string().optional(),
    quantity: z.number().min(1),
    unit: z.string(),
    unitPrice: z.number().min(0),
    discountPercent: z.number().min(0).max(100).default(0),
    discountAmount: z.number().min(0).default(0),
    taxPercent: z.number().min(0).default(7),
    lineTotal: z.number(),
  })).min(1, 'At least one order line is required'),
  // Totals
  subtotal: z.number().default(0),
  discountTotal: z.number().default(0),
  taxTotal: z.number().default(0),
  grandTotal: z.number().default(0),
  // Payment
  paymentTerms: z.string().optional(),
  currency: z.string().default('THB'),
  // Notes
  customerNotes: z.string().optional(),
  internalNotes: z.string().optional(),
});

type SalesOrderFormData = z.infer<typeof salesOrderSchema>;

interface SalesOrderFormProps {
  initialData?: Partial<SalesOrderFormData>;
  onSubmit: (data: SalesOrderFormData) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

// Mock Data
const mockCustomers = [
  { id: 'C001', code: 'CUST-001', name: 'ABC Company Ltd.', email: 'contact@abc.com', phone: '02-123-4567' },
  { id: 'C002', code: 'CUST-002', name: 'XYZ Industries', email: 'info@xyz.com', phone: '02-234-5678' },
  { id: 'C003', code: 'CUST-003', name: 'Thai Manufacturing Co.', email: 'sales@thaimfg.com', phone: '02-345-6789' },
];

const mockItems = [
  { id: 'I001', code: 'ITM-001', name: 'Widget A', unit: 'PCS', price: 150 },
  { id: 'I002', code: 'ITM-002', name: 'Widget B', unit: 'PCS', price: 250 },
  { id: 'I003', code: 'ITM-003', name: 'Assembly Kit', unit: 'SET', price: 1500 },
  { id: 'I004', code: 'ITM-004', name: 'Component X', unit: 'BOX', price: 450 },
];

const statusOptions = [
  { value: 'draft', label: 'Draft', color: 'bg-gray-100 text-gray-800' },
  { value: 'confirmed', label: 'Confirmed', color: 'bg-blue-100 text-blue-800' },
  { value: 'processing', label: 'Processing', color: 'bg-yellow-100 text-yellow-800' },
  { value: 'shipped', label: 'Shipped', color: 'bg-purple-100 text-purple-800' },
  { value: 'delivered', label: 'Delivered', color: 'bg-green-100 text-green-800' },
  { value: 'cancelled', label: 'Cancelled', color: 'bg-red-100 text-red-800' },
];

const shippingMethods = [
  { value: 'standard', label: 'Standard Delivery (3-5 days)' },
  { value: 'express', label: 'Express Delivery (1-2 days)' },
  { value: 'pickup', label: 'Customer Pickup' },
  { value: 'freight', label: 'Freight Shipping' },
];

export const SalesOrderForm: React.FC<SalesOrderFormProps> = ({
  initialData,
  onSubmit,
  onCancel,
  isLoading = false,
}) => {
  const { t, i18n } = useTranslation();
  const [activeTab, setActiveTab] = useState<'details' | 'lines' | 'shipping' | 'payment'>('details');

  const {
    register,
    handleSubmit,
    watch,
    control,
    setValue,
    formState: { errors },
  } = useForm<SalesOrderFormData>({
    resolver: zodResolver(salesOrderSchema),
    defaultValues: {
      orderNumber: '',
      orderDate: new Date().toISOString().split('T')[0],
      expectedDeliveryDate: '',
      status: 'draft',
      customerId: '',
      customerCode: '',
      customerName: '',
      contactPerson: '',
      contactEmail: '',
      contactPhone: '',
      shippingAddress: '',
      shippingCity: '',
      shippingPostalCode: '',
      shippingCountry: 'Thailand',
      shippingMethod: 'standard',
      orderLines: [],
      subtotal: 0,
      discountTotal: 0,
      taxTotal: 0,
      grandTotal: 0,
      paymentTerms: 'net30',
      currency: 'THB',
      customerNotes: '',
      internalNotes: '',
      ...initialData,
    },
  });

  const { fields, append, remove, update } = useFieldArray({
    control,
    name: 'orderLines',
  });

  const orderLines = watch('orderLines');
  const status = watch('status');

  // Calculate line total and update totals
  const calculateLineTotal = (index: number, field: 'quantity' | 'unitPrice' | 'discountPercent' | 'taxPercent', value: number) => {
    const line = orderLines[index];
    if (!line) return;

    const updatedLine = { ...line, [field]: value };
    
    const baseAmount = updatedLine.quantity * updatedLine.unitPrice;
    const discountAmount = baseAmount * (updatedLine.discountPercent / 100);
    const afterDiscount = baseAmount - discountAmount;
    const taxAmount = afterDiscount * (updatedLine.taxPercent / 100);
    const lineTotal = afterDiscount + taxAmount;

    update(index, {
      ...updatedLine,
      discountAmount,
      lineTotal,
    });

    // Recalculate totals
    setTimeout(() => calculateTotals(), 100);
  };

  const calculateTotals = () => {
    const lines = watch('orderLines');
    const subtotal = lines.reduce((sum, line) => sum + (line.quantity * line.unitPrice), 0);
    const discountTotal = lines.reduce((sum, line) => sum + line.discountAmount, 0);
    const afterDiscount = subtotal - discountTotal;
    const taxTotal = lines.reduce((sum, line) => {
      const lineAfterDiscount = (line.quantity * line.unitPrice) - line.discountAmount;
      return sum + (lineAfterDiscount * (line.taxPercent / 100));
    }, 0);
    const grandTotal = afterDiscount + taxTotal;

    setValue('subtotal', subtotal);
    setValue('discountTotal', discountTotal);
    setValue('taxTotal', taxTotal);
    setValue('grandTotal', grandTotal);
  };

  const handleCustomerChange = (customerId: string) => {
    const customer = mockCustomers.find(c => c.id === customerId);
    if (customer) {
      setValue('customerId', customer.id);
      setValue('customerCode', customer.code);
      setValue('customerName', customer.name);
      setValue('contactEmail', customer.email);
      setValue('contactPhone', customer.phone);
    }
  };

  const addOrderLine = () => {
    append({
      lineNo: fields.length + 1,
      itemId: '',
      itemCode: '',
      itemName: '',
      description: '',
      quantity: 1,
      unit: 'PCS',
      unitPrice: 0,
      discountPercent: 0,
      discountAmount: 0,
      taxPercent: 7,
      lineTotal: 0,
    });
  };

  const handleItemSelect = (index: number, itemId: string) => {
    const item = mockItems.find(i => i.id === itemId);
    if (item) {
      const line = orderLines[index];
      const lineTotal = line.quantity * item.price * (1 + line.taxPercent / 100);
      
      update(index, {
        ...line,
        itemId: item.id,
        itemCode: item.code,
        itemName: item.name,
        unit: item.unit,
        unitPrice: item.price,
        lineTotal,
      });

      setTimeout(() => calculateTotals(), 100);
    }
  };

  const tabs = [
    { id: 'details', label: 'Order Details', icon: FileText },
    { id: 'lines', label: 'Order Lines', icon: Package },
    { id: 'shipping', label: 'Shipping', icon: Truck },
    { id: 'payment', label: 'Payment & Notes', icon: CreditCard },
  ];

  const subtotal = watch('subtotal');
  const discountTotal = watch('discountTotal');
  const taxTotal = watch('taxTotal');
  const grandTotal = watch('grandTotal');

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Header Card */}
      <Card className="p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-primary-100 dark:bg-primary-900/30 rounded-lg">
              <ShoppingCart className="w-8 h-8 text-primary-600" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                {initialData ? 'Edit Sales Order' : 'New Sales Order'}
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {initialData ? `Order: ${initialData.orderNumber}` : 'Create a new sales order'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div>
              <label className="block text-xs text-gray-500 mb-1">Status</label>
              <Select {...register('status')} className="w-36">
                {statusOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
            </div>
          </div>
        </div>
      </Card>

      {/* Tabs */}
      <div className="border-b border-gray-200 dark:border-gray-700">
        <nav className="flex gap-4 overflow-x-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${
                  activeTab === tab.id
                    ? 'border-primary-600 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Order Details Tab */}
      {activeTab === 'details' && (
        <div className="space-y-6">
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5 text-primary-600" />
              Order Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Order Number *
                </label>
                <Input
                  {...register('orderNumber')}
                  placeholder="e.g., SO-2024-0001"
                  error={errors.orderNumber?.message}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Order Date *
                </label>
                <Input
                  type="date"
                  {...register('orderDate')}
                  error={errors.orderDate?.message}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Expected Delivery Date
                </label>
                <Input
                  type="date"
                  {...register('expectedDeliveryDate')}
                />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <User className="w-5 h-5 text-primary-600" />
              Customer Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="lg:col-span-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Customer *
                </label>
                <Select
                  {...register('customerId')}
                  onChange={(e) => handleCustomerChange(e.target.value)}
                >
                  <option value="">Select customer</option>
                  {mockCustomers.map((customer) => (
                    <option key={customer.id} value={customer.id}>
                      {customer.code} - {customer.name}
                    </option>
                  ))}
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Contact Person
                </label>
                <Input
                  {...register('contactPerson')}
                  placeholder="Contact name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Email
                </label>
                <Input
                  {...register('contactEmail')}
                  type="email"
                  placeholder="Email"
                  className="bg-gray-50"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Phone
                </label>
                <Input
                  {...register('contactPhone')}
                  placeholder="Phone"
                  className="bg-gray-50"
                />
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Order Lines Tab */}
      {activeTab === 'lines' && (
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <Package className="w-5 h-5 text-primary-600" />
              Order Lines
            </h3>
            <Button type="button" variant="outline" size="sm" onClick={addOrderLine}>
              <Plus className="w-4 h-4 mr-1" />
              Add Item
            </Button>
          </div>

          {fields.length === 0 ? (
            <div className="text-center py-12 text-gray-500 dark:text-gray-400">
              <Package className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No items added yet</p>
              <p className="text-sm">Click "Add Item" to start adding products</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-800">
                  <tr>
                    <th className="px-2 py-2 text-left text-xs font-medium text-gray-500 uppercase">#</th>
                    <th className="px-2 py-2 text-left text-xs font-medium text-gray-500 uppercase">Item</th>
                    <th className="px-2 py-2 text-right text-xs font-medium text-gray-500 uppercase w-20">Qty</th>
                    <th className="px-2 py-2 text-left text-xs font-medium text-gray-500 uppercase w-16">Unit</th>
                    <th className="px-2 py-2 text-right text-xs font-medium text-gray-500 uppercase w-28">Price</th>
                    <th className="px-2 py-2 text-right text-xs font-medium text-gray-500 uppercase w-20">Disc %</th>
                    <th className="px-2 py-2 text-right text-xs font-medium text-gray-500 uppercase w-20">VAT %</th>
                    <th className="px-2 py-2 text-right text-xs font-medium text-gray-500 uppercase w-28">Total</th>
                    <th className="px-2 py-2 w-10"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {fields.map((field, index) => (
                    <tr key={field.id}>
                      <td className="px-2 py-2 text-sm text-gray-500">{index + 1}</td>
                      <td className="px-2 py-2">
                        <Select
                          {...register(`orderLines.${index}.itemId`)}
                          onChange={(e) => handleItemSelect(index, e.target.value)}
                          className="min-w-[200px]"
                        >
                          <option value="">Select item</option>
                          {mockItems.map((item) => (
                            <option key={item.id} value={item.id}>
                              {item.code} - {item.name}
                            </option>
                          ))}
                        </Select>
                      </td>
                      <td className="px-2 py-2">
                        <Controller
                          name={`orderLines.${index}.quantity`}
                          control={control}
                          render={({ field }) => (
                            <Input
                              type="number"
                              {...field}
                              onChange={(e) => {
                                const value = parseInt(e.target.value) || 1;
                                field.onChange(value);
                                calculateLineTotal(index, 'quantity', value);
                              }}
                              className="text-right w-20"
                              min="1"
                            />
                          )}
                        />
                      </td>
                      <td className="px-2 py-2">
                        <Input
                          {...register(`orderLines.${index}.unit`)}
                          readOnly
                          className="bg-gray-50 w-16"
                        />
                      </td>
                      <td className="px-2 py-2">
                        <Controller
                          name={`orderLines.${index}.unitPrice`}
                          control={control}
                          render={({ field }) => (
                            <Input
                              type="number"
                              {...field}
                              onChange={(e) => {
                                const value = parseFloat(e.target.value) || 0;
                                field.onChange(value);
                                calculateLineTotal(index, 'unitPrice', value);
                              }}
                              className="text-right w-28"
                              min="0"
                              step="0.01"
                            />
                          )}
                        />
                      </td>
                      <td className="px-2 py-2">
                        <Controller
                          name={`orderLines.${index}.discountPercent`}
                          control={control}
                          render={({ field }) => (
                            <Input
                              type="number"
                              {...field}
                              onChange={(e) => {
                                const value = parseFloat(e.target.value) || 0;
                                field.onChange(value);
                                calculateLineTotal(index, 'discountPercent', value);
                              }}
                              className="text-right w-20"
                              min="0"
                              max="100"
                            />
                          )}
                        />
                      </td>
                      <td className="px-2 py-2">
                        <Controller
                          name={`orderLines.${index}.taxPercent`}
                          control={control}
                          render={({ field }) => (
                            <Input
                              type="number"
                              {...field}
                              onChange={(e) => {
                                const value = parseFloat(e.target.value) || 0;
                                field.onChange(value);
                                calculateLineTotal(index, 'taxPercent', value);
                              }}
                              className="text-right w-20"
                              min="0"
                            />
                          )}
                        />
                      </td>
                      <td className="px-2 py-2 text-right font-mono font-medium">
                        {formatCurrency(orderLines[index]?.lineTotal || 0)}
                      </td>
                      <td className="px-2 py-2">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            remove(index);
                            setTimeout(() => calculateTotals(), 100);
                          }}
                          className="text-red-500 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Totals Summary */}
          {fields.length > 0 && (
            <div className="mt-6 border-t pt-4">
              <div className="flex justify-end">
                <div className="w-72 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">Subtotal:</span>
                    <span className="font-mono">{formatCurrency(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-sm text-red-600">
                    <span>Discount:</span>
                    <span className="font-mono">-{formatCurrency(discountTotal)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">VAT (7%):</span>
                    <span className="font-mono">{formatCurrency(taxTotal)}</span>
                  </div>
                  <div className="flex justify-between text-lg font-bold border-t pt-2">
                    <span>Grand Total:</span>
                    <span className="font-mono text-primary-600">{formatCurrency(grandTotal)}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </Card>
      )}

      {/* Shipping Tab */}
      {activeTab === 'shipping' && (
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <Truck className="w-5 h-5 text-primary-600" />
            Shipping Information
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Shipping Address
              </label>
              <Textarea
                {...register('shippingAddress')}
                placeholder="Enter shipping address"
                rows={3}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                City
              </label>
              <Input
                {...register('shippingCity')}
                placeholder="City"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Postal Code
              </label>
              <Input
                {...register('shippingPostalCode')}
                placeholder="Postal code"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Country
              </label>
              <Select {...register('shippingCountry')}>
                <option value="Thailand">Thailand</option>
                <option value="Singapore">Singapore</option>
                <option value="Malaysia">Malaysia</option>
                <option value="Vietnam">Vietnam</option>
                <option value="Other">Other</option>
              </Select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Shipping Method
              </label>
              <Select {...register('shippingMethod')}>
                {shippingMethods.map((method) => (
                  <option key={method.value} value={method.value}>
                    {method.label}
                  </option>
                ))}
              </Select>
            </div>
          </div>
        </Card>
      )}

      {/* Payment & Notes Tab */}
      {activeTab === 'payment' && (
        <div className="space-y-6">
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-primary-600" />
              Payment Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Payment Terms
                </label>
                <Select {...register('paymentTerms')}>
                  <option value="cod">Cash on Delivery</option>
                  <option value="prepaid">Prepaid</option>
                  <option value="net7">Net 7 Days</option>
                  <option value="net15">Net 15 Days</option>
                  <option value="net30">Net 30 Days</option>
                  <option value="net45">Net 45 Days</option>
                  <option value="net60">Net 60 Days</option>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Currency
                </label>
                <Select {...register('currency')}>
                  <option value="THB">THB - Thai Baht</option>
                  <option value="USD">USD - US Dollar</option>
                  <option value="EUR">EUR - Euro</option>
                </Select>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Notes
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Customer Notes (visible on documents)
                </label>
                <Textarea
                  {...register('customerNotes')}
                  placeholder="Notes to appear on customer documents..."
                  rows={3}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Internal Notes (for reference only)
                </label>
                <Textarea
                  {...register('internalNotes')}
                  placeholder="Internal notes, not visible to customer..."
                  rows={3}
                />
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Form Actions */}
      <div className="flex items-center justify-end gap-3 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        {status === 'draft' && (
          <Button type="button" variant="outline">
            Save as Draft
          </Button>
        )}
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Saving...' : initialData ? 'Update Order' : 'Create Order'}
        </Button>
      </div>
    </form>
  );
};

export default SalesOrderForm;
