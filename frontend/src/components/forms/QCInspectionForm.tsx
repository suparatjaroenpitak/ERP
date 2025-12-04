import React from 'react';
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
  ClipboardCheck,
  Package,
  Calendar,
  User,
  AlertCircle,
  CheckCircle,
  XCircle,
  FileText,
  Ruler,
  Target,
  Settings,
} from 'lucide-react';

// Validation Schema
const checkItemSchema = z.object({
  checkPointId: z.string().min(1, 'Check point is required'),
  checkPointName: z.string().optional(),
  specification: z.string().optional(),
  lowerLimit: z.number().optional(),
  upperLimit: z.number().optional(),
  targetValue: z.string().optional(),
  actualValue: z.string().optional(),
  measurementValue: z.number().optional(),
  unit: z.string().optional(),
  result: z.enum(['pass', 'fail', 'conditional', 'na']).default('na'),
  remarks: z.string().optional(),
});

const qcInspectionSchema = z.object({
  inspectionNumber: z.string().min(1, 'Inspection number is required'),
  inspectionDate: z.string().min(1, 'Inspection date is required'),
  inspectionType: z.enum(['incoming', 'in_process', 'final', 'random']),
  
  // Reference document
  sourceType: z.enum(['purchase_order', 'production_order', 'goods_receipt', 'other']),
  sourceDocumentId: z.string().optional(),
  sourceDocumentNumber: z.string().optional(),
  
  // Item being inspected
  itemId: z.string().min(1, 'Item is required'),
  itemCode: z.string().optional(),
  itemName: z.string().optional(),
  batchNumber: z.string().optional(),
  lotNumber: z.string().optional(),
  
  // Quantity
  inspectedQuantity: z.number().min(1, 'Inspected quantity is required'),
  sampleSize: z.number().min(1, 'Sample size is required'),
  passedQuantity: z.number().min(0).default(0),
  failedQuantity: z.number().min(0).default(0),
  unit: z.string().min(1, 'Unit is required'),
  
  // Inspector info
  inspectorId: z.string().min(1, 'Inspector is required'),
  inspectorName: z.string().optional(),
  
  // Check points
  checkItems: z.array(checkItemSchema).min(1, 'At least one check point is required'),
  
  // Overall result
  overallResult: z.enum(['pass', 'fail', 'conditional', 'pending']).default('pending'),
  status: z.enum(['draft', 'in_progress', 'completed', 'cancelled']).default('draft'),
  
  // Disposition
  disposition: z.enum(['accept', 'reject', 'return_to_supplier', 'rework', 'hold', 'pending']).optional(),
  dispositionNotes: z.string().optional(),
  
  // Notes
  findings: z.string().optional(),
  correctiveAction: z.string().optional(),
  remarks: z.string().optional(),
});

type QCInspectionFormData = z.infer<typeof qcInspectionSchema>;

interface Item {
  id: string;
  code: string;
  name: string;
  unit: string;
}

interface Inspector {
  id: string;
  name: string;
  department: string;
}

interface CheckPoint {
  id: string;
  name: string;
  specification: string;
  lowerLimit?: number;
  upperLimit?: number;
  unit?: string;
}

interface SourceDocument {
  id: string;
  number: string;
  type: string;
}

interface QCInspectionFormProps {
  initialData?: Partial<QCInspectionFormData>;
  items: Item[];
  inspectors: Inspector[];
  checkPoints: CheckPoint[];
  sourceDocuments: SourceDocument[];
  onSubmit: (data: QCInspectionFormData) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

const inspectionTypeOptions = [
  { value: 'incoming', label: 'Incoming Inspection', labelTh: 'ตรวจรับสินค้า' },
  { value: 'in_process', label: 'In-Process Inspection', labelTh: 'ตรวจระหว่างกระบวนการ' },
  { value: 'final', label: 'Final Inspection', labelTh: 'ตรวจสินค้าสำเร็จรูป' },
  { value: 'random', label: 'Random Inspection', labelTh: 'สุ่มตรวจ' },
];

const sourceTypeOptions = [
  { value: 'purchase_order', label: 'Purchase Order' },
  { value: 'production_order', label: 'Production Order' },
  { value: 'goods_receipt', label: 'Goods Receipt' },
  { value: 'other', label: 'Other' },
];

const resultOptions = [
  { value: 'pass', label: 'Pass', icon: CheckCircle, color: 'text-green-500' },
  { value: 'fail', label: 'Fail', icon: XCircle, color: 'text-red-500' },
  { value: 'conditional', label: 'Conditional', icon: AlertCircle, color: 'text-yellow-500' },
  { value: 'na', label: 'N/A', icon: null, color: 'text-gray-400' },
];

export const QCInspectionForm: React.FC<QCInspectionFormProps> = ({
  initialData,
  items,
  inspectors,
  checkPoints,
  sourceDocuments,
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
  } = useForm<QCInspectionFormData>({
    resolver: zodResolver(qcInspectionSchema),
    defaultValues: {
      inspectionNumber: '',
      inspectionDate: today,
      inspectionType: 'incoming',
      sourceType: 'purchase_order',
      sourceDocumentId: '',
      sourceDocumentNumber: '',
      itemId: '',
      itemCode: '',
      itemName: '',
      batchNumber: '',
      lotNumber: '',
      inspectedQuantity: 0,
      sampleSize: 0,
      passedQuantity: 0,
      failedQuantity: 0,
      unit: '',
      inspectorId: '',
      inspectorName: '',
      checkItems: [
        {
          checkPointId: '',
          result: 'na',
        },
      ],
      overallResult: 'pending',
      status: 'draft',
      disposition: 'pending',
      dispositionNotes: '',
      findings: '',
      correctiveAction: '',
      remarks: '',
      ...initialData,
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'checkItems',
  });

  const watchCheckItems = watch('checkItems');
  const overallResult = watch('overallResult');

  const handleAddCheckItem = () => {
    append({
      checkPointId: '',
      result: 'na',
    });
  };

  const handleItemChange = (itemId: string) => {
    const item = items.find((i) => i.id === itemId);
    if (item) {
      setValue('itemCode', item.code);
      setValue('itemName', item.name);
      setValue('unit', item.unit);
    }
  };

  const handleInspectorChange = (inspectorId: string) => {
    const inspector = inspectors.find((i) => i.id === inspectorId);
    if (inspector) {
      setValue('inspectorName', inspector.name);
    }
  };

  const handleCheckPointChange = (index: number, checkPointId: string) => {
    const cp = checkPoints.find((c) => c.id === checkPointId);
    if (cp) {
      setValue(`checkItems.${index}.checkPointName`, cp.name);
      setValue(`checkItems.${index}.specification`, cp.specification);
      setValue(`checkItems.${index}.lowerLimit`, cp.lowerLimit);
      setValue(`checkItems.${index}.upperLimit`, cp.upperLimit);
      setValue(`checkItems.${index}.unit`, cp.unit);
    }
  };

  // Calculate pass/fail counts
  const passCount = watchCheckItems.filter((item) => item.result === 'pass').length;
  const failCount = watchCheckItems.filter((item) => item.result === 'fail').length;
  const totalChecks = watchCheckItems.filter((item) => item.result !== 'na').length;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Inspection Information */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <ClipboardCheck className="w-5 h-5 text-primary-600" />
          Inspection Information
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Inspection Number *
            </label>
            <Input
              {...register('inspectionNumber')}
              placeholder="e.g., QC-2024-001"
              error={errors.inspectionNumber?.message}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Inspection Date *
            </label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                type="date"
                {...register('inspectionDate')}
                className="pl-10"
                error={errors.inspectionDate?.message}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Inspection Type *
            </label>
            <Select {...register('inspectionType')}>
              {inspectionTypeOptions.map((option) => (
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
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </Select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Source Type
            </label>
            <Select {...register('sourceType')}>
              {sourceTypeOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Source Document
            </label>
            <Select {...register('sourceDocumentId')}>
              <option value="">Select Document</option>
              {sourceDocuments.map((doc) => (
                <option key={doc.id} value={doc.id}>
                  {doc.number}
                </option>
              ))}
            </Select>
          </div>

          <div className="lg:col-span-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Inspector *
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Controller
                name="inspectorId"
                control={control}
                render={({ field }) => (
                  <Select
                    {...field}
                    onChange={(e) => {
                      field.onChange(e);
                      handleInspectorChange(e.target.value);
                    }}
                    className="pl-10"
                  >
                    <option value="">Select Inspector</option>
                    {inspectors.map((inspector) => (
                      <option key={inspector.id} value={inspector.id}>
                        {inspector.name} - {inspector.department}
                      </option>
                    ))}
                  </Select>
                )}
              />
            </div>
            {errors.inspectorId && (
              <p className="text-sm text-red-500 mt-1">{errors.inspectorId.message}</p>
            )}
          </div>
        </div>
      </Card>

      {/* Item Information */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <Package className="w-5 h-5 text-primary-600" />
          Item Information
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="lg:col-span-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Item *
            </label>
            <Controller
              name="itemId"
              control={control}
              render={({ field }) => (
                <Select
                  {...field}
                  onChange={(e) => {
                    field.onChange(e);
                    handleItemChange(e.target.value);
                  }}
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
            {errors.itemId && (
              <p className="text-sm text-red-500 mt-1">{errors.itemId.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Batch Number
            </label>
            <Input
              {...register('batchNumber')}
              placeholder="Batch/Lot number"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Lot Number
            </label>
            <Input
              {...register('lotNumber')}
              placeholder="Lot number"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Inspected Quantity *
            </label>
            <Controller
              name="inspectedQuantity"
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
              Sample Size *
            </label>
            <Controller
              name="sampleSize"
              control={control}
              render={({ field }) => (
                <Input
                  type="number"
                  {...field}
                  onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                  min="0"
                  step="1"
                />
              )}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Unit *
            </label>
            <Input
              {...register('unit')}
              placeholder="PCS, KG, etc."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Passed Quantity
            </label>
            <Controller
              name="passedQuantity"
              control={control}
              render={({ field }) => (
                <Input
                  type="number"
                  {...field}
                  onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                  min="0"
                  step="0.01"
                  className="bg-green-50 dark:bg-green-900/20"
                />
              )}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Failed Quantity
            </label>
            <Controller
              name="failedQuantity"
              control={control}
              render={({ field }) => (
                <Input
                  type="number"
                  {...field}
                  onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                  min="0"
                  step="0.01"
                  className="bg-red-50 dark:bg-red-900/20"
                />
              )}
            />
          </div>
        </div>
      </Card>

      {/* Check Points */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            <Target className="w-5 h-5 text-primary-600" />
            Quality Check Points
          </h3>
          <Button type="button" variant="outline" size="sm" onClick={handleAddCheckItem}>
            <Plus className="w-4 h-4 mr-1" />
            Add Check Point
          </Button>
        </div>

        <div className="space-y-4">
          {fields.map((field, index) => (
            <div
              key={field.id}
              className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700"
            >
              <div className="flex items-start justify-between mb-3">
                <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Check Point #{index + 1}
                </span>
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
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-3">
                <div className="lg:col-span-2">
                  <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                    Check Point
                  </label>
                  <Controller
                    name={`checkItems.${index}.checkPointId`}
                    control={control}
                    render={({ field: cpField }) => (
                      <Select
                        {...cpField}
                        onChange={(e) => {
                          cpField.onChange(e);
                          handleCheckPointChange(index, e.target.value);
                        }}
                      >
                        <option value="">Select Check Point</option>
                        {checkPoints.map((cp) => (
                          <option key={cp.id} value={cp.id}>
                            {cp.name}
                          </option>
                        ))}
                      </Select>
                    )}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                    Target / Spec
                  </label>
                  <Input
                    {...register(`checkItems.${index}.specification`)}
                    placeholder="Specification"
                    readOnly
                    className="bg-gray-100 dark:bg-gray-700"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                    Actual Value
                  </label>
                  <Input
                    {...register(`checkItems.${index}.actualValue`)}
                    placeholder="Enter value"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                    Result
                  </label>
                  <Controller
                    name={`checkItems.${index}.result`}
                    control={control}
                    render={({ field }) => (
                      <Select {...field}>
                        {resultOptions.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </Select>
                    )}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                    Remarks
                  </label>
                  <Input
                    {...register(`checkItems.${index}.remarks`)}
                    placeholder="Notes"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Check Summary */}
        <div className="mt-4 flex items-center gap-6 p-4 bg-gray-100 dark:bg-gray-700 rounded-lg">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-green-500" />
            <span className="text-sm font-medium">Pass: {passCount}</span>
          </div>
          <div className="flex items-center gap-2">
            <XCircle className="w-5 h-5 text-red-500" />
            <span className="text-sm font-medium">Fail: {failCount}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600 dark:text-gray-400">
              Total Checked: {totalChecks} / {watchCheckItems.length}
            </span>
          </div>
        </div>
      </Card>

      {/* Overall Result & Disposition */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <Settings className="w-5 h-5 text-primary-600" />
          Result & Disposition
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Overall Result
            </label>
            <Select
              {...register('overallResult')}
              className={`${
                overallResult === 'pass'
                  ? 'border-green-500 bg-green-50 dark:bg-green-900/20'
                  : overallResult === 'fail'
                  ? 'border-red-500 bg-red-50 dark:bg-red-900/20'
                  : ''
              }`}
            >
              <option value="pending">Pending</option>
              <option value="pass">Pass</option>
              <option value="fail">Fail</option>
              <option value="conditional">Conditional</option>
            </Select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Disposition
            </label>
            <Select {...register('disposition')}>
              <option value="pending">Pending Decision</option>
              <option value="accept">Accept</option>
              <option value="reject">Reject</option>
              <option value="return_to_supplier">Return to Supplier</option>
              <option value="rework">Rework Required</option>
              <option value="hold">Hold for Review</option>
            </Select>
          </div>

          <div className="lg:col-span-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Disposition Notes
            </label>
            <Input
              {...register('dispositionNotes')}
              placeholder="Notes about the disposition decision..."
            />
          </div>
        </div>
      </Card>

      {/* Notes & Findings */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <FileText className="w-5 h-5 text-primary-600" />
          Findings & Actions
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Findings
            </label>
            <Textarea
              {...register('findings')}
              placeholder="Describe inspection findings..."
              rows={4}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Corrective Action
            </label>
            <Textarea
              {...register('correctiveAction')}
              placeholder="Required corrective actions..."
              rows={4}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Remarks
            </label>
            <Textarea
              {...register('remarks')}
              placeholder="Additional remarks..."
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
          {isLoading ? 'Saving...' : initialData ? 'Update Inspection' : 'Create Inspection'}
        </Button>
      </div>
    </form>
  );
};

export default QCInspectionForm;
