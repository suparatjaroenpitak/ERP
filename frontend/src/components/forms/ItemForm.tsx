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
import {
  Package,
  Tag,
  DollarSign,
  Boxes,
  Settings,
  FileText,
  Plus,
  Trash2,
  Image,
  Barcode,
  Scale,
} from 'lucide-react';

// Validation Schema
const itemSchema = z.object({
  itemCode: z.string().min(1, 'Item code is required'),
  itemName: z.string().min(1, 'Item name is required'),
  itemNameTh: z.string().optional(),
  itemType: z.enum(['raw_material', 'finished_goods', 'semi_finished', 'consumable', 'service']),
  category: z.string().min(1, 'Category is required'),
  subCategory: z.string().optional(),
  brand: z.string().optional(),
  model: z.string().optional(),
  description: z.string().optional(),
  // Pricing
  unitPrice: z.number().min(0, 'Unit price must be positive'),
  costPrice: z.number().min(0, 'Cost price must be positive'),
  currency: z.string().default('THB'),
  // Units
  baseUnit: z.string().min(1, 'Base unit is required'),
  purchaseUnit: z.string().optional(),
  salesUnit: z.string().optional(),
  // Inventory
  trackInventory: z.boolean().default(true),
  minStock: z.number().min(0).default(0),
  maxStock: z.number().min(0).default(0),
  reorderPoint: z.number().min(0).default(0),
  reorderQty: z.number().min(0).default(0),
  leadTimeDays: z.number().min(0).default(0),
  // Physical
  weight: z.number().optional(),
  weightUnit: z.string().optional(),
  length: z.number().optional(),
  width: z.number().optional(),
  height: z.number().optional(),
  dimensionUnit: z.string().optional(),
  // Identifiers
  barcode: z.string().optional(),
  sku: z.string().optional(),
  hscode: z.string().optional(),
  // Accounting
  salesAccountCode: z.string().optional(),
  purchaseAccountCode: z.string().optional(),
  inventoryAccountCode: z.string().optional(),
  // Flags
  isSellable: z.boolean().default(true),
  isPurchasable: z.boolean().default(true),
  isActive: z.boolean().default(true),
  // Attributes
  attributes: z.array(z.object({
    name: z.string(),
    value: z.string(),
  })).optional(),
});

type ItemFormData = z.infer<typeof itemSchema>;

interface ItemFormProps {
  initialData?: Partial<ItemFormData>;
  onSubmit: (data: ItemFormData) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

const itemTypeOptions = [
  { value: 'raw_material', label: 'Raw Material', labelTh: 'วัตถุดิบ' },
  { value: 'finished_goods', label: 'Finished Goods', labelTh: 'สินค้าสำเร็จรูป' },
  { value: 'semi_finished', label: 'Semi-Finished', labelTh: 'สินค้ากึ่งสำเร็จรูป' },
  { value: 'consumable', label: 'Consumable', labelTh: 'วัสดุสิ้นเปลือง' },
  { value: 'service', label: 'Service', labelTh: 'บริการ' },
];

const unitOptions = [
  { value: 'PCS', label: 'Piece (PCS)' },
  { value: 'BOX', label: 'Box' },
  { value: 'CTN', label: 'Carton (CTN)' },
  { value: 'KG', label: 'Kilogram (KG)' },
  { value: 'G', label: 'Gram (G)' },
  { value: 'L', label: 'Liter (L)' },
  { value: 'ML', label: 'Milliliter (ML)' },
  { value: 'M', label: 'Meter (M)' },
  { value: 'CM', label: 'Centimeter (CM)' },
  { value: 'SET', label: 'Set' },
  { value: 'PACK', label: 'Pack' },
  { value: 'ROLL', label: 'Roll' },
  { value: 'SHEET', label: 'Sheet' },
];

const categoryOptions = [
  { value: 'electronics', label: 'Electronics' },
  { value: 'mechanical', label: 'Mechanical Parts' },
  { value: 'chemicals', label: 'Chemicals' },
  { value: 'packaging', label: 'Packaging' },
  { value: 'office', label: 'Office Supplies' },
  { value: 'maintenance', label: 'Maintenance' },
  { value: 'safety', label: 'Safety Equipment' },
  { value: 'other', label: 'Other' },
];

export const ItemForm: React.FC<ItemFormProps> = ({
  initialData,
  onSubmit,
  onCancel,
  isLoading = false,
}) => {
  const { t, i18n } = useTranslation();
  const [activeTab, setActiveTab] = useState<'basic' | 'inventory' | 'pricing' | 'attributes'>('basic');

  const {
    register,
    handleSubmit,
    watch,
    control,
    formState: { errors },
  } = useForm<ItemFormData>({
    resolver: zodResolver(itemSchema),
    defaultValues: {
      itemCode: '',
      itemName: '',
      itemNameTh: '',
      itemType: 'finished_goods',
      category: '',
      subCategory: '',
      brand: '',
      model: '',
      description: '',
      unitPrice: 0,
      costPrice: 0,
      currency: 'THB',
      baseUnit: 'PCS',
      purchaseUnit: '',
      salesUnit: '',
      trackInventory: true,
      minStock: 0,
      maxStock: 0,
      reorderPoint: 0,
      reorderQty: 0,
      leadTimeDays: 0,
      weight: undefined,
      weightUnit: 'KG',
      length: undefined,
      width: undefined,
      height: undefined,
      dimensionUnit: 'CM',
      barcode: '',
      sku: '',
      hscode: '',
      salesAccountCode: '4100',
      purchaseAccountCode: '5100',
      inventoryAccountCode: '1130',
      isSellable: true,
      isPurchasable: true,
      isActive: true,
      attributes: [],
      ...initialData,
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'attributes',
  });

  const trackInventory = watch('trackInventory');
  const itemType = watch('itemType');

  const tabs = [
    { id: 'basic', label: 'Basic Info', icon: Package },
    { id: 'inventory', label: 'Inventory', icon: Boxes },
    { id: 'pricing', label: 'Pricing & Accounting', icon: DollarSign },
    { id: 'attributes', label: 'Attributes', icon: Settings },
  ];

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Tabs */}
      <div className="border-b border-gray-200 dark:border-gray-700">
        <nav className="flex gap-4">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-primary-600 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Basic Information Tab */}
      {activeTab === 'basic' && (
        <div className="space-y-6">
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <Package className="w-5 h-5 text-primary-600" />
              Item Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Item Code *
                </label>
                <Input
                  {...register('itemCode')}
                  placeholder="e.g., ITM-001"
                  error={errors.itemCode?.message}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Item Type *
                </label>
                <Select {...register('itemType')}>
                  {itemTypeOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {i18n.language === 'th' ? option.labelTh : option.label}
                    </option>
                  ))}
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Category *
                </label>
                <Select {...register('category')} error={errors.category?.message}>
                  <option value="">Select category</option>
                  {categoryOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="lg:col-span-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Item Name (English) *
                </label>
                <Input
                  {...register('itemName')}
                  placeholder="Enter item name"
                  error={errors.itemName?.message}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Sub Category
                </label>
                <Input
                  {...register('subCategory')}
                  placeholder="Enter sub-category"
                />
              </div>

              <div className="lg:col-span-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Item Name (Thai)
                </label>
                <Input
                  {...register('itemNameTh')}
                  placeholder="กรอกชื่อสินค้าภาษาไทย"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Brand
                </label>
                <Input
                  {...register('brand')}
                  placeholder="Enter brand"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Model
                </label>
                <Input
                  {...register('model')}
                  placeholder="Enter model"
                />
              </div>

              <div className="md:col-span-2 lg:col-span-3">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Description
                </label>
                <Textarea
                  {...register('description')}
                  placeholder="Enter item description"
                  rows={3}
                />
              </div>
            </div>
          </Card>

          {/* Identifiers */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <Barcode className="w-5 h-5 text-primary-600" />
              Identifiers
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Barcode
                </label>
                <div className="relative">
                  <Barcode className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    {...register('barcode')}
                    placeholder="Enter barcode"
                    className="pl-10"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  SKU
                </label>
                <Input
                  {...register('sku')}
                  placeholder="Enter SKU"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  HS Code
                </label>
                <Input
                  {...register('hscode')}
                  placeholder="For customs"
                />
              </div>
            </div>
          </Card>

          {/* Units & Physical */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <Scale className="w-5 h-5 text-primary-600" />
              Units & Physical Properties
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Base Unit *
                </label>
                <Select {...register('baseUnit')}>
                  {unitOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Purchase Unit
                </label>
                <Select {...register('purchaseUnit')}>
                  <option value="">Same as base</option>
                  {unitOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Sales Unit
                </label>
                <Select {...register('salesUnit')}>
                  <option value="">Same as base</option>
                  {unitOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="flex items-center gap-4 pt-6">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    {...register('isSellable')}
                    className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                  />
                  <span className="text-sm text-gray-700 dark:text-gray-300">Sellable</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    {...register('isPurchasable')}
                    className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                  />
                  <span className="text-sm text-gray-700 dark:text-gray-300">Purchasable</span>
                </label>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Weight
                </label>
                <div className="flex gap-2">
                  <Controller
                    name="weight"
                    control={control}
                    render={({ field }) => (
                      <Input
                        type="number"
                        {...field}
                        value={field.value || ''}
                        onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                        placeholder="0.00"
                        className="flex-1"
                      />
                    )}
                  />
                  <Select {...register('weightUnit')} className="w-20">
                    <option value="KG">KG</option>
                    <option value="G">G</option>
                    <option value="LB">LB</option>
                  </Select>
                </div>
              </div>

              <div className="lg:col-span-3">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Dimensions (L x W x H)
                </label>
                <div className="flex gap-2 items-center">
                  <Controller
                    name="length"
                    control={control}
                    render={({ field }) => (
                      <Input
                        type="number"
                        {...field}
                        value={field.value || ''}
                        onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                        placeholder="Length"
                        className="flex-1"
                      />
                    )}
                  />
                  <span className="text-gray-400">×</span>
                  <Controller
                    name="width"
                    control={control}
                    render={({ field }) => (
                      <Input
                        type="number"
                        {...field}
                        value={field.value || ''}
                        onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                        placeholder="Width"
                        className="flex-1"
                      />
                    )}
                  />
                  <span className="text-gray-400">×</span>
                  <Controller
                    name="height"
                    control={control}
                    render={({ field }) => (
                      <Input
                        type="number"
                        {...field}
                        value={field.value || ''}
                        onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                        placeholder="Height"
                        className="flex-1"
                      />
                    )}
                  />
                  <Select {...register('dimensionUnit')} className="w-20">
                    <option value="CM">CM</option>
                    <option value="M">M</option>
                    <option value="IN">IN</option>
                  </Select>
                </div>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Inventory Tab */}
      {activeTab === 'inventory' && (
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <Boxes className="w-5 h-5 text-primary-600" />
            Inventory Settings
          </h3>
          
          <div className="mb-6">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                {...register('trackInventory')}
                className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Track Inventory for this item
              </span>
            </label>
            <p className="text-sm text-gray-500 dark:text-gray-400 ml-6 mt-1">
              Enable inventory tracking to monitor stock levels and receive low stock alerts
            </p>
          </div>

          {trackInventory && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Minimum Stock Level
                </label>
                <Controller
                  name="minStock"
                  control={control}
                  render={({ field }) => (
                    <Input
                      type="number"
                      {...field}
                      onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                      placeholder="0"
                      min="0"
                    />
                  )}
                />
                <p className="text-xs text-gray-500 mt-1">Alert when stock goes below</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Maximum Stock Level
                </label>
                <Controller
                  name="maxStock"
                  control={control}
                  render={({ field }) => (
                    <Input
                      type="number"
                      {...field}
                      onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                      placeholder="0"
                      min="0"
                    />
                  )}
                />
                <p className="text-xs text-gray-500 mt-1">Maximum storage capacity</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Reorder Point
                </label>
                <Controller
                  name="reorderPoint"
                  control={control}
                  render={({ field }) => (
                    <Input
                      type="number"
                      {...field}
                      onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                      placeholder="0"
                      min="0"
                    />
                  )}
                />
                <p className="text-xs text-gray-500 mt-1">Auto reorder trigger level</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Reorder Quantity
                </label>
                <Controller
                  name="reorderQty"
                  control={control}
                  render={({ field }) => (
                    <Input
                      type="number"
                      {...field}
                      onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                      placeholder="0"
                      min="0"
                    />
                  )}
                />
                <p className="text-xs text-gray-500 mt-1">Standard order quantity</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Lead Time (Days)
                </label>
                <Controller
                  name="leadTimeDays"
                  control={control}
                  render={({ field }) => (
                    <Input
                      type="number"
                      {...field}
                      onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                      placeholder="0"
                      min="0"
                    />
                  )}
                />
                <p className="text-xs text-gray-500 mt-1">Expected delivery time</p>
              </div>
            </div>
          )}

          {itemType === 'service' && (
            <div className="mt-4 p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
              <p className="text-sm text-yellow-800 dark:text-yellow-400">
                ℹ️ Service items do not require inventory tracking
              </p>
            </div>
          )}
        </Card>
      )}

      {/* Pricing & Accounting Tab */}
      {activeTab === 'pricing' && (
        <div className="space-y-6">
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-primary-600" />
              Pricing
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Unit Price (Selling) *
                </label>
                <Controller
                  name="unitPrice"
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

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Cost Price *
                </label>
                <Controller
                  name="costPrice"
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
            </div>

            {/* Profit Margin Display */}
            <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400">Profit Margin:</span>
                <span className="text-lg font-bold text-green-600 dark:text-green-400">
                  {watch('unitPrice') > 0 && watch('costPrice') > 0
                    ? `${(((watch('unitPrice') - watch('costPrice')) / watch('unitPrice')) * 100).toFixed(1)}%`
                    : '-'}
                </span>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5 text-primary-600" />
              Accounting Codes
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Sales Account
                </label>
                <Select {...register('salesAccountCode')}>
                  <option value="4100">4100 - Sales Revenue</option>
                  <option value="4200">4200 - Service Revenue</option>
                  <option value="4300">4300 - Other Income</option>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Purchase Account
                </label>
                <Select {...register('purchaseAccountCode')}>
                  <option value="5100">5100 - Cost of Goods Sold</option>
                  <option value="5200">5200 - Operating Expenses</option>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Inventory Account
                </label>
                <Select {...register('inventoryAccountCode')}>
                  <option value="1130">1130 - Inventory</option>
                  <option value="1131">1131 - Raw Materials</option>
                  <option value="1132">1132 - Work in Progress</option>
                  <option value="1133">1133 - Finished Goods</option>
                </Select>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Attributes Tab */}
      {activeTab === 'attributes' && (
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <Tag className="w-5 h-5 text-primary-600" />
              Custom Attributes
            </h3>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => append({ name: '', value: '' })}
            >
              <Plus className="w-4 h-4 mr-1" />
              Add Attribute
            </Button>
          </div>

          {fields.length === 0 ? (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              <Settings className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No custom attributes defined</p>
              <p className="text-sm">Click "Add Attribute" to add custom properties</p>
            </div>
          ) : (
            <div className="space-y-3">
              {fields.map((field, index) => (
                <div key={field.id} className="flex items-center gap-3">
                  <Input
                    {...register(`attributes.${index}.name`)}
                    placeholder="Attribute name (e.g., Color, Size)"
                    className="flex-1"
                  />
                  <Input
                    {...register(`attributes.${index}.value`)}
                    placeholder="Value"
                    className="flex-1"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => remove(index)}
                    className="text-red-500 hover:text-red-700"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* Status & Actions */}
      <Card className="p-6">
        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              {...register('isActive')}
              className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
            />
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Active Item
            </span>
          </label>

          <div className="flex items-center gap-3">
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Saving...' : initialData ? 'Update Item' : 'Create Item'}
            </Button>
          </div>
        </div>
      </Card>
    </form>
  );
};

export default ItemForm;
