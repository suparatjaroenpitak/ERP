import React from 'react';
import { useForm, Controller } from 'react-hook-form';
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
  Building2,
  FileText,
  Calendar,
  Clipboard,
  User,
  Truck,
  CheckCircle,
  AlertCircle,
  ClipboardCheck,
} from 'lucide-react';

// Validation Schema
const goodsReceiptSchema = z.object({
  receiptNumber: z.string().min(1, 'Receipt number is required'),
  receiptDate: z.string().min(1, 'Receipt date is required'),
  receiptType: z.enum(['purchase_order', 'return', 'transfer', 'adjustment', 'production']),
  
  // Source document
  sourceType: z.string().optional(),
  sourceDocumentNumber: z.string().optional(),
  purchaseOrderId: z.string().optional(),
  supplierId: z.string().optional(),
  supplierName: z.string().optional(),
  deliveryNoteNumber: z.string().optional(),
  invoiceNumber: z.string().optional(),
  
  // Destination
  warehouseId: z.string().min(1, 'Warehouse is required'),
  locationId: z.string().optional(),
  
  // Inspection
  inspectionRequired: z.boolean().default(true),
  inspectionStatus: z.enum(['pending', 'in_progress', 'passed', 'failed', 'partial']).optional(),
  inspectedBy: z.string().optional(),
  inspectionDate: z.string().optional(),
  inspectionNotes: z.string().optional(),
  
  // Receiver info
  receivedBy: z.string().min(1, 'Receiver name is required'),
  carrierName: z.string().optional(),
  vehicleNumber: z.string().optional(),
  driverName: z.string().optional(),
  
  // Status
  status: z.enum(['draft', 'pending_inspection', 'inspecting', 'completed', 'cancelled']).default('draft'),
  
  // Notes
  remarks: z.string().optional(),
  internalNotes: z.string().optional(),
});

type GoodsReceiptFormData = z.infer<typeof goodsReceiptSchema>;

interface Warehouse {
  id: string;
  code: string;
  name: string;
}

interface Location {
  id: string;
  code: string;
  name: string;
}

interface Supplier {
  id: string;
  code: string;
  name: string;
}

interface PurchaseOrder {
  id: string;
  poNumber: string;
  supplierName: string;
}

interface GoodsReceiptFormProps {
  initialData?: Partial<GoodsReceiptFormData>;
  warehouses: Warehouse[];
  locations: Location[];
  suppliers: Supplier[];
  purchaseOrders: PurchaseOrder[];
  onSubmit: (data: GoodsReceiptFormData) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

const receiptTypeOptions = [
  { value: 'purchase_order', label: 'Purchase Order Receipt', labelTh: 'รับจากใบสั่งซื้อ' },
  { value: 'return', label: 'Customer Return', labelTh: 'รับคืนจากลูกค้า' },
  { value: 'transfer', label: 'Transfer In', labelTh: 'รับโอนย้าย' },
  { value: 'adjustment', label: 'Adjustment', labelTh: 'ปรับปรุงสต็อก' },
  { value: 'production', label: 'Production Output', labelTh: 'ผลผลิตจากการผลิต' },
];

const inspectionStatusOptions = [
  { value: 'pending', label: 'Pending', color: 'text-gray-500' },
  { value: 'in_progress', label: 'In Progress', color: 'text-blue-500' },
  { value: 'passed', label: 'Passed', color: 'text-green-500' },
  { value: 'failed', label: 'Failed', color: 'text-red-500' },
  { value: 'partial', label: 'Partial Pass', color: 'text-yellow-500' },
];

export const GoodsReceiptForm: React.FC<GoodsReceiptFormProps> = ({
  initialData,
  warehouses,
  locations,
  suppliers,
  purchaseOrders,
  onSubmit,
  onCancel,
  isLoading = false,
}) => {
  const { t, i18n } = useTranslation();
  const today = new Date().toISOString().split('T')[0];

  const {
    register,
    handleSubmit,
    watch,
    control,
    setValue,
    formState: { errors },
  } = useForm<GoodsReceiptFormData>({
    resolver: zodResolver(goodsReceiptSchema),
    defaultValues: {
      receiptNumber: '',
      receiptDate: today,
      receiptType: 'purchase_order',
      sourceType: '',
      sourceDocumentNumber: '',
      purchaseOrderId: '',
      supplierId: '',
      supplierName: '',
      deliveryNoteNumber: '',
      invoiceNumber: '',
      warehouseId: '',
      locationId: '',
      inspectionRequired: true,
      inspectionStatus: 'pending',
      inspectedBy: '',
      inspectionDate: '',
      inspectionNotes: '',
      receivedBy: '',
      carrierName: '',
      vehicleNumber: '',
      driverName: '',
      status: 'draft',
      remarks: '',
      internalNotes: '',
      ...initialData,
    },
  });

  const receiptType = watch('receiptType');
  const inspectionRequired = watch('inspectionRequired');
  const purchaseOrderId = watch('purchaseOrderId');

  const handlePurchaseOrderChange = (poId: string) => {
    const po = purchaseOrders.find((p) => p.id === poId);
    if (po) {
      setValue('sourceDocumentNumber', po.poNumber);
      setValue('supplierName', po.supplierName);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Receipt Information */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <Clipboard className="w-5 h-5 text-primary-600" />
          Receipt Information
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Receipt Number *
            </label>
            <Input
              {...register('receiptNumber')}
              placeholder="e.g., GR-2024-001"
              error={errors.receiptNumber?.message}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Receipt Date *
            </label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                type="date"
                {...register('receiptDate')}
                className="pl-10"
                error={errors.receiptDate?.message}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Receipt Type *
            </label>
            <Select {...register('receiptType')}>
              {receiptTypeOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {i18n.language === 'th' ? option.labelTh : option.label}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Status
            </label>
            <Select {...register('status')}>
              <option value="draft">Draft</option>
              <option value="pending_inspection">Pending Inspection</option>
              <option value="inspecting">Inspecting</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </Select>
          </div>
        </div>
      </Card>

      {/* Source Document */}
      {receiptType === 'purchase_order' && (
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <FileText className="w-5 h-5 text-primary-600" />
            Source Document
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Purchase Order
              </label>
              <Controller
                name="purchaseOrderId"
                control={control}
                render={({ field }) => (
                  <Select
                    {...field}
                    onChange={(e) => {
                      field.onChange(e);
                      handlePurchaseOrderChange(e.target.value);
                    }}
                  >
                    <option value="">Select Purchase Order</option>
                    {purchaseOrders.map((po) => (
                      <option key={po.id} value={po.id}>
                        {po.poNumber} - {po.supplierName}
                      </option>
                    ))}
                  </Select>
                )}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Supplier
              </label>
              <div className="relative">
                <Building2 className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  {...register('supplierName')}
                  className="pl-10"
                  placeholder="Supplier name"
                  readOnly={!!purchaseOrderId}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Delivery Note No.
              </label>
              <Input
                {...register('deliveryNoteNumber')}
                placeholder="Supplier's delivery note"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Invoice Number
              </label>
              <Input
                {...register('invoiceNumber')}
                placeholder="Supplier's invoice number"
              />
            </div>
          </div>
        </Card>
      )}

      {/* Destination */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <Package className="w-5 h-5 text-primary-600" />
          Destination
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Warehouse *
            </label>
            <Select {...register('warehouseId')}>
              <option value="">Select Warehouse</option>
              {warehouses.map((wh) => (
                <option key={wh.id} value={wh.id}>
                  {wh.code} - {wh.name}
                </option>
              ))}
            </Select>
            {errors.warehouseId && (
              <p className="text-sm text-red-500 mt-1">{errors.warehouseId.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Location/Bin
            </label>
            <Select {...register('locationId')}>
              <option value="">Select Location</option>
              {locations.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.code} - {loc.name}
                </option>
              ))}
            </Select>
          </div>
        </div>
      </Card>

      {/* Delivery Information */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <Truck className="w-5 h-5 text-primary-600" />
          Delivery Information
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Received By *
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                {...register('receivedBy')}
                className="pl-10"
                placeholder="Receiver name"
                error={errors.receivedBy?.message}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Carrier Name
            </label>
            <Input
              {...register('carrierName')}
              placeholder="e.g., Kerry, Flash"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Vehicle Number
            </label>
            <Input
              {...register('vehicleNumber')}
              placeholder="e.g., กข-1234"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Driver Name
            </label>
            <Input
              {...register('driverName')}
              placeholder="Driver name"
            />
          </div>
        </div>
      </Card>

      {/* Quality Inspection */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <ClipboardCheck className="w-5 h-5 text-primary-600" />
          Quality Inspection
        </h3>
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Controller
              name="inspectionRequired"
              control={control}
              render={({ field }) => (
                <input
                  type="checkbox"
                  checked={field.value}
                  onChange={field.onChange}
                  className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                />
              )}
            />
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Inspection Required
            </label>
          </div>

          {inspectionRequired && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Inspection Status
                </label>
                <Select {...register('inspectionStatus')}>
                  {inspectionStatusOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Inspected By
                </label>
                <Input
                  {...register('inspectedBy')}
                  placeholder="Inspector name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Inspection Date
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    type="date"
                    {...register('inspectionDate')}
                    className="pl-10"
                  />
                </div>
              </div>

              <div className="lg:col-span-4">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Inspection Notes
                </label>
                <Textarea
                  {...register('inspectionNotes')}
                  placeholder="Enter inspection findings, measurements, defects found..."
                  rows={3}
                />
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* Notes */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <FileText className="w-5 h-5 text-primary-600" />
          Notes & Remarks
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Remarks
            </label>
            <Textarea
              {...register('remarks')}
              placeholder="General remarks about this receipt..."
              rows={4}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Internal Notes
            </label>
            <Textarea
              {...register('internalNotes')}
              placeholder="Internal notes (not printed on documents)..."
              rows={4}
            />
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
          {isLoading ? 'Saving...' : initialData ? 'Update Receipt' : 'Create Receipt'}
        </Button>
      </div>
    </form>
  );
};

export default GoodsReceiptForm;
