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
  ShoppingCart,
  Truck,
  FileText,
  Calculator,
  Calendar,
  Package,
  Building2,
} from 'lucide-react';

// Validation Schema
const purchaseOrderLineSchema = z.object({
  itemId: z.string().min(1, 'Item is required'),
  itemCode: z.string().optional(),
  itemName: z.string().optional(),
  description: z.string().optional(),
  quantity: z.number().min(0.01, 'Quantity must be greater than 0'),
  unit: z.string().min(1, 'Unit is required'),
  unitPrice: z.number().min(0, 'Unit price must be positive'),
  discountPercent: z.number().min(0).max(100).default(0),
  taxRate: z.number().min(0).max(100).default(7),
  expectedDeliveryDate: z.string().optional(),
  notes: z.string().optional(),
});

const purchaseOrderSchema = z.object({
  poNumber: z.string().min(1, 'PO number is required'),
  supplierId: z.string().min(1, 'Supplier is required'),
  orderDate: z.string().min(1, 'Order date is required'),
  expectedDeliveryDate: z.string().min(1, 'Expected delivery date is required'),
  deliveryAddress: z.string().optional(),
  warehouseId: z.string().optional(),
  currency: z.string().default('THB'),
  exchangeRate: z.number().default(1),
  paymentTerms: z.string().optional(),
  shippingMethod: z.string().optional(),
  shippingCost: z.number().min(0).default(0),
  lines: z.array(purchaseOrderLineSchema).min(1, 'At least one item is required'),
  notes: z.string().optional(),
  internalNotes: z.string().optional(),
  priority: z.enum(['low', 'normal', 'high', 'urgent']).default('normal'),
});

type PurchaseOrderFormData = z.infer<typeof purchaseOrderSchema>;

interface Supplier {
  id: string;
  code: string;
  name: string;
}

interface Item {
  id: string;
  code: string;
  name: string;
  unit: string;
  price: number;
}

interface Warehouse {
  id: string;
  code: string;
  name: string;
}

interface PurchaseOrderFormProps {
  initialData?: Partial<PurchaseOrderFormData>;
  suppliers: Supplier[];
  items: Item[];
  warehouses: Warehouse[];
  onSubmit: (data: PurchaseOrderFormData) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export const PurchaseOrderForm: React.FC<PurchaseOrderFormProps> = ({
  initialData,
  suppliers,
  items,
  warehouses,
  onSubmit,
  onCancel,
  isLoading = false,
}) => {
  const { t } = useTranslation();
  const today = new Date().toISOString().split('T')[0];

  const {
    register,
    handleSubmit,
    watch,
    control,
    setValue,
    formState: { errors },
  } = useForm<PurchaseOrderFormData>({
    resolver: zodResolver(purchaseOrderSchema),
    defaultValues: {
      poNumber: '',
      supplierId: '',
      orderDate: today,
      expectedDeliveryDate: '',
      deliveryAddress: '',
      warehouseId: '',
      currency: 'THB',
      exchangeRate: 1,
      paymentTerms: 'net30',
      shippingMethod: '',
      shippingCost: 0,
      lines: [
        {
          itemId: '',
          quantity: 1,
          unit: '',
          unitPrice: 0,
          discountPercent: 0,
          taxRate: 7,
        },
      ],
      notes: '',
      internalNotes: '',
      priority: 'normal',
      ...initialData,
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'lines',
  });

  const watchLines = watch('lines');
  const watchShippingCost = watch('shippingCost');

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
    const grandTotal = netAmount + totalTax + (watchShippingCost || 0);

    return {
      subtotal,
      totalDiscount,
      netAmount,
      totalTax,
      shippingCost: watchShippingCost || 0,
      grandTotal,
    };
  }, [watchLines, watchShippingCost]);

  const handleAddLine = () => {
    append({
      itemId: '',
      quantity: 1,
      unit: '',
      unitPrice: 0,
      discountPercent: 0,
      taxRate: 7,
    });
  };

  const handleItemChange = (index: number, itemId: string) => {
    const selectedItem = items.find((item) => item.id === itemId);
    if (selectedItem) {
      setValue(`lines.${index}.itemCode`, selectedItem.code);
      setValue(`lines.${index}.itemName`, selectedItem.name);
      setValue(`lines.${index}.unit`, selectedItem.unit);
      setValue(`lines.${index}.unitPrice`, selectedItem.price);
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
      {/* Header Information */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <ShoppingCart className="w-5 h-5 text-primary-600" />
          Order Information
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              PO Number *
            </label>
            <Input
              {...register('poNumber')}
              placeholder="e.g., PO-2024-001"
              error={errors.poNumber?.message}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Order Date *
            </label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                type="date"
                {...register('orderDate')}
                className="pl-10"
                error={errors.orderDate?.message}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Expected Delivery *
            </label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                type="date"
                {...register('expectedDeliveryDate')}
                className="pl-10"
                error={errors.expectedDeliveryDate?.message}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Priority
            </label>
            <Select {...register('priority')}>
              <option value="low">Low</option>
              <option value="normal">Normal</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </Select>
          </div>

          <div className="lg:col-span-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Supplier *
            </label>
            <div className="relative">
              <Building2 className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Select {...register('supplierId')} className="pl-10">
                <option value="">Select Supplier</option>
                {suppliers.map((supplier) => (
                  <option key={supplier.id} value={supplier.id}>
                    {supplier.code} - {supplier.name}
                  </option>
                ))}
              </Select>
            </div>
            {errors.supplierId && (
              <p className="text-sm text-red-500 mt-1">{errors.supplierId.message}</p>
            )}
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
              <option value="CNY">CNY - Chinese Yuan</option>
            </Select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Exchange Rate
            </label>
            <Controller
              name="exchangeRate"
              control={control}
              render={({ field }) => (
                <Input
                  type="number"
                  {...field}
                  onChange={(e) => field.onChange(parseFloat(e.target.value) || 1)}
                  min="0.0001"
                  step="0.0001"
                />
              )}
            />
          </div>
        </div>
      </Card>

      {/* Delivery & Payment */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <Truck className="w-5 h-5 text-primary-600" />
          Delivery & Payment
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Destination Warehouse
            </label>
            <div className="relative">
              <Package className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Select {...register('warehouseId')} className="pl-10">
                <option value="">Select Warehouse</option>
                {warehouses.map((wh) => (
                  <option key={wh.id} value={wh.id}>
                    {wh.code} - {wh.name}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Payment Terms
            </label>
            <Select {...register('paymentTerms')}>
              <option value="prepaid">Prepaid</option>
              <option value="cod">Cash on Delivery</option>
              <option value="net7">Net 7 Days</option>
              <option value="net15">Net 15 Days</option>
              <option value="net30">Net 30 Days</option>
              <option value="net45">Net 45 Days</option>
              <option value="net60">Net 60 Days</option>
            </Select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Shipping Method
            </label>
            <Input
              {...register('shippingMethod')}
              placeholder="e.g., Express, Standard"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Shipping Cost
            </label>
            <Controller
              name="shippingCost"
              control={control}
              render={({ field }) => (
                <Input
                  type="number"
                  {...field}
                  onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                  placeholder="0.00"
                  min="0"
                  step="0.01"
                />
              )}
            />
          </div>

          <div className="lg:col-span-4">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Delivery Address
            </label>
            <Textarea
              {...register('deliveryAddress')}
              placeholder="Enter delivery address if different from warehouse address..."
              rows={2}
            />
          </div>
        </div>
      </Card>

      {/* Order Lines */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            <Package className="w-5 h-5 text-primary-600" />
            Order Items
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
                <th className="pb-3 pr-4">Item</th>
                <th className="pb-3 pr-4 text-right">Quantity</th>
                <th className="pb-3 pr-4">Unit</th>
                <th className="pb-3 pr-4 text-right">Unit Price</th>
                <th className="pb-3 pr-4 text-right">Disc %</th>
                <th className="pb-3 pr-4 text-right">Tax %</th>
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
                            className="min-w-[200px]"
                          >
                            <option value="">Select Item</option>
                            {items.map((item) => (
                              <option key={item.id} value={item.id}>
                                {item.code} - {item.name}
                              </option>
                            ))}
                          </Select>
                        )}
                      />
                      {errors.lines?.[index]?.itemId && (
                        <p className="text-xs text-red-500 mt-1">
                          {errors.lines[index]?.itemId?.message}
                        </p>
                      )}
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
                            className="w-24 text-right"
                            min="0.01"
                            step="0.01"
                          />
                        )}
                      />
                    </td>
                    <td className="py-3 pr-4">
                      <Input
                        {...register(`lines.${index}.unit`)}
                        className="w-20"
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
                            className="w-20 text-right"
                            min="0"
                            max="100"
                            step="0.01"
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
                            className="w-20 text-right"
                            min="0"
                            max="100"
                            step="0.01"
                          />
                        )}
                      />
                    </td>
                    <td className="py-3 pr-4 text-right font-medium text-gray-900 dark:text-white">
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

      {/* Order Summary */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <Calculator className="w-5 h-5 text-primary-600" />
          Order Summary
        </h3>
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Notes */}
          <div className="flex-1 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Notes to Supplier
              </label>
              <Textarea
                {...register('notes')}
                placeholder="Notes visible to supplier..."
                rows={3}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Internal Notes
              </label>
              <Textarea
                {...register('internalNotes')}
                placeholder="Internal notes (not visible to supplier)..."
                rows={3}
              />
            </div>
          </div>

          {/* Summary */}
          <div className="lg:w-80 bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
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
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">Shipping:</span>
                <span className="font-medium">{formatCurrency(totals.shippingCost)}</span>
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
          {isLoading ? 'Creating...' : initialData ? 'Update Order' : 'Create Order'}
        </Button>
      </div>
    </form>
  );
};

export default PurchaseOrderForm;
