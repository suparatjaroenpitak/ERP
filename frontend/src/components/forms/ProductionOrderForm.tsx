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
  Factory,
  Calendar,
  Package,
  Users,
  Settings,
  FileText,
  Plus,
  Trash2,
  Clock,
  AlertTriangle,
  CheckCircle,
  Layers,
} from 'lucide-react';

// Validation Schema
const productionOrderSchema = z.object({
  orderNumber: z.string().min(1, 'Order number is required'),
  status: z.enum(['draft', 'planned', 'released', 'in_progress', 'completed', 'cancelled']).default('draft'),
  priority: z.enum(['low', 'normal', 'high', 'urgent']).default('normal'),
  // Product Info
  productId: z.string().min(1, 'Product is required'),
  productCode: z.string().optional(),
  productName: z.string().optional(),
  bomId: z.string().optional(),
  bomVersion: z.string().optional(),
  // Quantity
  plannedQty: z.number().min(1, 'Quantity must be at least 1'),
  completedQty: z.number().min(0).default(0),
  scrappedQty: z.number().min(0).default(0),
  unit: z.string().min(1, 'Unit is required'),
  // Dates
  plannedStartDate: z.string().min(1, 'Planned start date is required'),
  plannedEndDate: z.string().min(1, 'Planned end date is required'),
  actualStartDate: z.string().optional(),
  actualEndDate: z.string().optional(),
  // Resources
  workcenterId: z.string().optional(),
  workcenterName: z.string().optional(),
  assignedTo: z.string().optional(),
  // Cost
  estimatedCost: z.number().min(0).default(0),
  actualCost: z.number().min(0).default(0),
  // Related Documents
  salesOrderId: z.string().optional(),
  salesOrderNo: z.string().optional(),
  // Materials
  materials: z.array(z.object({
    itemId: z.string(),
    itemCode: z.string(),
    itemName: z.string(),
    requiredQty: z.number(),
    issuedQty: z.number(),
    unit: z.string(),
    warehouseId: z.string().optional(),
  })).optional(),
  // Operations
  operations: z.array(z.object({
    operationNo: z.number(),
    operationName: z.string(),
    workcenterId: z.string(),
    setupTime: z.number(),
    runTime: z.number(),
    status: z.enum(['pending', 'in_progress', 'completed']),
  })).optional(),
  // Notes
  notes: z.string().optional(),
  specialInstructions: z.string().optional(),
});

type ProductionOrderFormData = z.infer<typeof productionOrderSchema>;

interface ProductionOrderFormProps {
  initialData?: Partial<ProductionOrderFormData>;
  onSubmit: (data: ProductionOrderFormData) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

// Mock Data for dropdowns
const mockProducts = [
  { id: 'P001', code: 'PRD-001', name: 'Widget A', unit: 'PCS', bomId: 'BOM-001' },
  { id: 'P002', code: 'PRD-002', name: 'Widget B', unit: 'PCS', bomId: 'BOM-002' },
  { id: 'P003', code: 'PRD-003', name: 'Assembly X', unit: 'SET', bomId: 'BOM-003' },
];

const mockWorkcenters = [
  { id: 'WC001', name: 'Assembly Line 1', capacity: 100 },
  { id: 'WC002', name: 'Assembly Line 2', capacity: 80 },
  { id: 'WC003', name: 'Machining Center', capacity: 50 },
  { id: 'WC004', name: 'Packaging Station', capacity: 200 },
];

const mockMaterials = [
  { id: 'M001', code: 'RAW-001', name: 'Steel Sheet', unit: 'KG', stock: 500 },
  { id: 'M002', code: 'RAW-002', name: 'Aluminum Rod', unit: 'M', stock: 200 },
  { id: 'M003', code: 'RAW-003', name: 'Screw M5', unit: 'PCS', stock: 10000 },
  { id: 'M004', code: 'RAW-004', name: 'Paint Blue', unit: 'L', stock: 50 },
];

const statusOptions = [
  { value: 'draft', label: 'Draft', color: 'bg-gray-100 text-gray-800' },
  { value: 'planned', label: 'Planned', color: 'bg-blue-100 text-blue-800' },
  { value: 'released', label: 'Released', color: 'bg-purple-100 text-purple-800' },
  { value: 'in_progress', label: 'In Progress', color: 'bg-yellow-100 text-yellow-800' },
  { value: 'completed', label: 'Completed', color: 'bg-green-100 text-green-800' },
  { value: 'cancelled', label: 'Cancelled', color: 'bg-red-100 text-red-800' },
];

const priorityOptions = [
  { value: 'low', label: 'Low', color: 'bg-gray-100 text-gray-700' },
  { value: 'normal', label: 'Normal', color: 'bg-blue-100 text-blue-700' },
  { value: 'high', label: 'High', color: 'bg-orange-100 text-orange-700' },
  { value: 'urgent', label: 'Urgent', color: 'bg-red-100 text-red-700' },
];

export const ProductionOrderForm: React.FC<ProductionOrderFormProps> = ({
  initialData,
  onSubmit,
  onCancel,
  isLoading = false,
}) => {
  const { t, i18n } = useTranslation();
  const [activeTab, setActiveTab] = useState<'basic' | 'materials' | 'operations' | 'costs'>('basic');

  const {
    register,
    handleSubmit,
    watch,
    control,
    setValue,
    formState: { errors },
  } = useForm<ProductionOrderFormData>({
    resolver: zodResolver(productionOrderSchema),
    defaultValues: {
      orderNumber: '',
      status: 'draft',
      priority: 'normal',
      productId: '',
      productCode: '',
      productName: '',
      bomId: '',
      bomVersion: '1.0',
      plannedQty: 1,
      completedQty: 0,
      scrappedQty: 0,
      unit: 'PCS',
      plannedStartDate: '',
      plannedEndDate: '',
      actualStartDate: '',
      actualEndDate: '',
      workcenterId: '',
      workcenterName: '',
      assignedTo: '',
      estimatedCost: 0,
      actualCost: 0,
      salesOrderId: '',
      salesOrderNo: '',
      materials: [],
      operations: [],
      notes: '',
      specialInstructions: '',
      ...initialData,
    },
  });

  const { fields: materialFields, append: appendMaterial, remove: removeMaterial } = useFieldArray({
    control,
    name: 'materials',
  });

  const { fields: operationFields, append: appendOperation, remove: removeOperation } = useFieldArray({
    control,
    name: 'operations',
  });

  const status = watch('status');
  const priority = watch('priority');
  const plannedQty = watch('plannedQty');
  const completedQty = watch('completedQty');

  const handleProductChange = (productId: string) => {
    const product = mockProducts.find(p => p.id === productId);
    if (product) {
      setValue('productId', product.id);
      setValue('productCode', product.code);
      setValue('productName', product.name);
      setValue('unit', product.unit);
      setValue('bomId', product.bomId);
    }
  };

  const addDefaultMaterial = () => {
    appendMaterial({
      itemId: '',
      itemCode: '',
      itemName: '',
      requiredQty: 0,
      issuedQty: 0,
      unit: 'PCS',
      warehouseId: '',
    });
  };

  const addOperation = () => {
    appendOperation({
      operationNo: operationFields.length + 1,
      operationName: '',
      workcenterId: '',
      setupTime: 0,
      runTime: 0,
      status: 'pending',
    });
  };

  const progressPercent = plannedQty > 0 ? Math.round((completedQty / plannedQty) * 100) : 0;

  const tabs = [
    { id: 'basic', label: 'Basic Info', icon: Factory },
    { id: 'materials', label: 'Materials', icon: Package },
    { id: 'operations', label: 'Operations', icon: Settings },
    { id: 'costs', label: 'Costs & Notes', icon: FileText },
  ];

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Header Card with Status */}
      <Card className="p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-primary-100 dark:bg-primary-900/30 rounded-lg">
              <Factory className="w-8 h-8 text-primary-600" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                {initialData ? 'Edit Production Order' : 'New Production Order'}
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {initialData ? `Order: ${initialData.orderNumber}` : 'Create a new production order'}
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
            <div>
              <label className="block text-xs text-gray-500 mb-1">Priority</label>
              <Select {...register('priority')} className="w-28">
                {priorityOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        {status !== 'draft' && (
          <div className="mt-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Production Progress
              </span>
              <span className="text-sm font-bold text-primary-600">
                {completedQty} / {plannedQty} ({progressPercent}%)
              </span>
            </div>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
              <div
                className={cn(
                  'h-3 rounded-full transition-all duration-500',
                  progressPercent >= 100 ? 'bg-green-500' : 'bg-primary-600'
                )}
                style={{ width: `${Math.min(progressPercent, 100)}%` }}
              />
            </div>
          </div>
        )}
      </Card>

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

      {/* Basic Info Tab */}
      {activeTab === 'basic' && (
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
                  placeholder="e.g., PO-2024-0001"
                  error={errors.orderNumber?.message}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Related Sales Order
                </label>
                <Input
                  {...register('salesOrderNo')}
                  placeholder="SO-XXXX-XXXX"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Assigned To
                </label>
                <Select {...register('assignedTo')}>
                  <option value="">Select assignee</option>
                  <option value="user1">John Doe - Supervisor</option>
                  <option value="user2">Jane Smith - Operator</option>
                  <option value="user3">Mike Wilson - Lead</option>
                </Select>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <Package className="w-5 h-5 text-primary-600" />
              Product Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="lg:col-span-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Product *
                </label>
                <Select
                  {...register('productId')}
                  onChange={(e) => handleProductChange(e.target.value)}
                >
                  <option value="">Select product</option>
                  {mockProducts.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.code} - {product.name}
                    </option>
                  ))}
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  BOM Version
                </label>
                <Input
                  {...register('bomVersion')}
                  placeholder="1.0"
                  readOnly
                  className="bg-gray-50"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Unit
                </label>
                <Input
                  {...register('unit')}
                  readOnly
                  className="bg-gray-50"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Planned Quantity *
                </label>
                <Controller
                  name="plannedQty"
                  control={control}
                  render={({ field }) => (
                    <Input
                      type="number"
                      {...field}
                      onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                      min="1"
                      error={errors.plannedQty?.message}
                    />
                  )}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Completed Qty
                </label>
                <Controller
                  name="completedQty"
                  control={control}
                  render={({ field }) => (
                    <Input
                      type="number"
                      {...field}
                      onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                      min="0"
                      className="bg-gray-50"
                    />
                  )}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Scrapped Qty
                </label>
                <Controller
                  name="scrappedQty"
                  control={control}
                  render={({ field }) => (
                    <Input
                      type="number"
                      {...field}
                      onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                      min="0"
                    />
                  )}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Work Center
                </label>
                <Select {...register('workcenterId')}>
                  <option value="">Select work center</option>
                  {mockWorkcenters.map((wc) => (
                    <option key={wc.id} value={wc.id}>
                      {wc.name}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-primary-600" />
              Schedule
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Planned Start Date *
                </label>
                <Input
                  type="datetime-local"
                  {...register('plannedStartDate')}
                  error={errors.plannedStartDate?.message}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Planned End Date *
                </label>
                <Input
                  type="datetime-local"
                  {...register('plannedEndDate')}
                  error={errors.plannedEndDate?.message}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Actual Start Date
                </label>
                <Input
                  type="datetime-local"
                  {...register('actualStartDate')}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Actual End Date
                </label>
                <Input
                  type="datetime-local"
                  {...register('actualEndDate')}
                />
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Materials Tab */}
      {activeTab === 'materials' && (
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <Package className="w-5 h-5 text-primary-600" />
              Bill of Materials
            </h3>
            <Button type="button" variant="outline" size="sm" onClick={addDefaultMaterial}>
              <Plus className="w-4 h-4 mr-1" />
              Add Material
            </Button>
          </div>

          {materialFields.length === 0 ? (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              <Layers className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No materials added yet</p>
              <p className="text-sm">Add materials required for this production order</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-800">
                  <tr>
                    <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Item</th>
                    <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase w-28">Required</th>
                    <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase w-28">Issued</th>
                    <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase w-20">Unit</th>
                    <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Warehouse</th>
                    <th className="px-3 py-2 w-10"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {materialFields.map((field, index) => (
                    <tr key={field.id}>
                      <td className="px-3 py-2">
                        <Select
                          {...register(`materials.${index}.itemId`)}
                          onChange={(e) => {
                            const material = mockMaterials.find(m => m.id === e.target.value);
                            if (material) {
                              setValue(`materials.${index}.itemCode`, material.code);
                              setValue(`materials.${index}.itemName`, material.name);
                              setValue(`materials.${index}.unit`, material.unit);
                            }
                          }}
                        >
                          <option value="">Select item</option>
                          {mockMaterials.map((m) => (
                            <option key={m.id} value={m.id}>
                              {m.code} - {m.name} (Stock: {m.stock})
                            </option>
                          ))}
                        </Select>
                      </td>
                      <td className="px-3 py-2">
                        <Controller
                          name={`materials.${index}.requiredQty`}
                          control={control}
                          render={({ field }) => (
                            <Input
                              type="number"
                              {...field}
                              onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                              className="text-right"
                              min="0"
                            />
                          )}
                        />
                      </td>
                      <td className="px-3 py-2">
                        <Controller
                          name={`materials.${index}.issuedQty`}
                          control={control}
                          render={({ field }) => (
                            <Input
                              type="number"
                              {...field}
                              onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                              className="text-right bg-gray-50"
                              min="0"
                            />
                          )}
                        />
                      </td>
                      <td className="px-3 py-2">
                        <Input
                          {...register(`materials.${index}.unit`)}
                          readOnly
                          className="bg-gray-50"
                        />
                      </td>
                      <td className="px-3 py-2">
                        <Select {...register(`materials.${index}.warehouseId`)}>
                          <option value="">Select</option>
                          <option value="WH01">Main Warehouse</option>
                          <option value="WH02">Production Store</option>
                        </Select>
                      </td>
                      <td className="px-3 py-2">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeMaterial(index)}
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
        </Card>
      )}

      {/* Operations Tab */}
      {activeTab === 'operations' && (
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <Settings className="w-5 h-5 text-primary-600" />
              Production Operations
            </h3>
            <Button type="button" variant="outline" size="sm" onClick={addOperation}>
              <Plus className="w-4 h-4 mr-1" />
              Add Operation
            </Button>
          </div>

          {operationFields.length === 0 ? (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              <Clock className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No operations defined</p>
              <p className="text-sm">Define the sequence of operations for production</p>
            </div>
          ) : (
            <div className="space-y-4">
              {operationFields.map((field, index) => (
                <div
                  key={field.id}
                  className="flex items-center gap-4 p-4 border border-gray-200 dark:border-gray-700 rounded-lg"
                >
                  <div className="flex-shrink-0 w-10 h-10 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center">
                    <span className="text-sm font-bold text-primary-600">{index + 1}</span>
                  </div>
                  <div className="flex-1 grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">Operation Name</label>
                      <Input
                        {...register(`operations.${index}.operationName`)}
                        placeholder="e.g., Cutting"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">Work Center</label>
                      <Select {...register(`operations.${index}.workcenterId`)}>
                        <option value="">Select</option>
                        {mockWorkcenters.map((wc) => (
                          <option key={wc.id} value={wc.id}>{wc.name}</option>
                        ))}
                      </Select>
                    </div>
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">Setup Time (min)</label>
                      <Controller
                        name={`operations.${index}.setupTime`}
                        control={control}
                        render={({ field }) => (
                          <Input
                            type="number"
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                            min="0"
                          />
                        )}
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">Run Time (min)</label>
                      <Controller
                        name={`operations.${index}.runTime`}
                        control={control}
                        render={({ field }) => (
                          <Input
                            type="number"
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                            min="0"
                          />
                        )}
                      />
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeOperation(index)}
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

      {/* Costs & Notes Tab */}
      {activeTab === 'costs' && (
        <div className="space-y-6">
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5 text-primary-600" />
              Cost Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Estimated Cost (THB)
                </label>
                <Controller
                  name="estimatedCost"
                  control={control}
                  render={({ field }) => (
                    <Input
                      type="number"
                      {...field}
                      onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                      min="0"
                      step="0.01"
                    />
                  )}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Actual Cost (THB)
                </label>
                <Controller
                  name="actualCost"
                  control={control}
                  render={({ field }) => (
                    <Input
                      type="number"
                      {...field}
                      onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                      min="0"
                      step="0.01"
                      className="bg-gray-50"
                    />
                  )}
                />
              </div>
            </div>

            {/* Cost Variance */}
            <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400">Cost Variance:</span>
                <span className={cn(
                  'text-lg font-bold',
                  watch('actualCost') > watch('estimatedCost')
                    ? 'text-red-600'
                    : 'text-green-600'
                )}>
                  {formatCurrency(watch('actualCost') - watch('estimatedCost'))}
                </span>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Notes & Instructions
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  General Notes
                </label>
                <Textarea
                  {...register('notes')}
                  placeholder="Enter any general notes for this production order..."
                  rows={3}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Special Instructions
                </label>
                <Textarea
                  {...register('specialInstructions')}
                  placeholder="Enter any special instructions for production..."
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
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Saving...' : initialData ? 'Update Order' : 'Create Order'}
        </Button>
      </div>
    </form>
  );
};

export default ProductionOrderForm;
