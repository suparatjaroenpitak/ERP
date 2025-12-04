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
  Wrench,
  Calendar,
  User,
  MapPin,
  AlertTriangle,
  Clock,
  FileText,
  Settings,
  CheckCircle,
  XCircle,
  Zap,
  Thermometer,
  Droplets,
  Cog,
} from 'lucide-react';

// Validation Schema
const maintenanceRequestSchema = z.object({
  requestNumber: z.string().min(1, 'Request number is required'),
  requestDate: z.string().min(1, 'Request date is required'),
  requestType: z.enum(['breakdown', 'preventive', 'corrective', 'predictive', 'emergency', 'improvement']),
  priority: z.enum(['low', 'medium', 'high', 'critical']),
  
  // Asset Information
  assetId: z.string().min(1, 'Asset/Equipment is required'),
  assetCode: z.string().optional(),
  assetName: z.string().optional(),
  assetLocation: z.string().optional(),
  departmentId: z.string().optional(),
  
  // Problem Description
  problemCategory: z.enum(['mechanical', 'electrical', 'hydraulic', 'pneumatic', 'electronic', 'software', 'other']),
  problemDescription: z.string().min(10, 'Please provide detailed problem description'),
  symptomsObserved: z.string().optional(),
  lastKnownGoodDate: z.string().optional(),
  
  // Requester Information
  requestedById: z.string().min(1, 'Requester is required'),
  requestedByName: z.string().optional(),
  requesterPhone: z.string().optional(),
  requesterEmail: z.string().optional(),
  
  // Assignment
  assignedToId: z.string().optional(),
  assignedToName: z.string().optional(),
  teamId: z.string().optional(),
  
  // Schedule
  scheduledStartDate: z.string().optional(),
  scheduledEndDate: z.string().optional(),
  estimatedDuration: z.number().min(0).optional(),
  durationUnit: z.enum(['minutes', 'hours', 'days']).default('hours'),
  
  // Work Details
  workPerformed: z.string().optional(),
  rootCause: z.string().optional(),
  actionTaken: z.string().optional(),
  partsUsed: z.string().optional(),
  
  // Completion
  actualStartDate: z.string().optional(),
  actualEndDate: z.string().optional(),
  downtime: z.number().min(0).optional(),
  
  // Status
  status: z.enum(['draft', 'submitted', 'approved', 'in_progress', 'on_hold', 'completed', 'cancelled']).default('draft'),
  
  // Cost
  estimatedCost: z.number().min(0).optional(),
  actualCost: z.number().min(0).optional(),
  
  // Notes
  remarks: z.string().optional(),
  internalNotes: z.string().optional(),
});

type MaintenanceRequestFormData = z.infer<typeof maintenanceRequestSchema>;

interface Asset {
  id: string;
  code: string;
  name: string;
  location: string;
}

interface Employee {
  id: string;
  name: string;
  department: string;
  phone?: string;
  email?: string;
}

interface Department {
  id: string;
  name: string;
}

interface Team {
  id: string;
  name: string;
}

interface MaintenanceRequestFormProps {
  initialData?: Partial<MaintenanceRequestFormData>;
  assets: Asset[];
  employees: Employee[];
  departments: Department[];
  teams: Team[];
  onSubmit: (data: MaintenanceRequestFormData) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

const requestTypeOptions = [
  { value: 'breakdown', label: 'Breakdown / เครื่องจักรเสีย', icon: XCircle, color: 'text-red-500' },
  { value: 'preventive', label: 'Preventive / บำรุงรักษาเชิงป้องกัน', icon: Settings, color: 'text-blue-500' },
  { value: 'corrective', label: 'Corrective / แก้ไข', icon: Wrench, color: 'text-orange-500' },
  { value: 'predictive', label: 'Predictive / คาดการณ์', icon: Thermometer, color: 'text-purple-500' },
  { value: 'emergency', label: 'Emergency / ฉุกเฉิน', icon: AlertTriangle, color: 'text-red-600' },
  { value: 'improvement', label: 'Improvement / ปรับปรุง', icon: Zap, color: 'text-green-500' },
];

const priorityOptions = [
  { value: 'low', label: 'Low / ต่ำ', color: 'bg-gray-100 text-gray-800' },
  { value: 'medium', label: 'Medium / ปานกลาง', color: 'bg-yellow-100 text-yellow-800' },
  { value: 'high', label: 'High / สูง', color: 'bg-orange-100 text-orange-800' },
  { value: 'critical', label: 'Critical / วิกฤต', color: 'bg-red-100 text-red-800' },
];

const problemCategoryOptions = [
  { value: 'mechanical', label: 'Mechanical / ระบบกล', icon: Cog },
  { value: 'electrical', label: 'Electrical / ระบบไฟฟ้า', icon: Zap },
  { value: 'hydraulic', label: 'Hydraulic / ระบบไฮดรอลิก', icon: Droplets },
  { value: 'pneumatic', label: 'Pneumatic / ระบบนิวเมติก', icon: Thermometer },
  { value: 'electronic', label: 'Electronic / ระบบอิเล็กทรอนิกส์', icon: Settings },
  { value: 'software', label: 'Software / ซอฟต์แวร์', icon: FileText },
  { value: 'other', label: 'Other / อื่นๆ', icon: Wrench },
];

export const MaintenanceRequestForm: React.FC<MaintenanceRequestFormProps> = ({
  initialData,
  assets,
  employees,
  departments,
  teams,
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
  } = useForm<MaintenanceRequestFormData>({
    resolver: zodResolver(maintenanceRequestSchema),
    defaultValues: {
      requestNumber: '',
      requestDate: today,
      requestType: 'breakdown',
      priority: 'medium',
      assetId: '',
      assetCode: '',
      assetName: '',
      assetLocation: '',
      departmentId: '',
      problemCategory: 'mechanical',
      problemDescription: '',
      symptomsObserved: '',
      lastKnownGoodDate: '',
      requestedById: '',
      requestedByName: '',
      requesterPhone: '',
      requesterEmail: '',
      assignedToId: '',
      assignedToName: '',
      teamId: '',
      scheduledStartDate: '',
      scheduledEndDate: '',
      estimatedDuration: undefined,
      durationUnit: 'hours',
      workPerformed: '',
      rootCause: '',
      actionTaken: '',
      partsUsed: '',
      actualStartDate: '',
      actualEndDate: '',
      downtime: undefined,
      status: 'draft',
      estimatedCost: undefined,
      actualCost: undefined,
      remarks: '',
      internalNotes: '',
      ...initialData,
    },
  });

  const requestType = watch('requestType');
  const priority = watch('priority');
  const status = watch('status');

  const handleAssetChange = (assetId: string) => {
    const asset = assets.find((a) => a.id === assetId);
    if (asset) {
      setValue('assetCode', asset.code);
      setValue('assetName', asset.name);
      setValue('assetLocation', asset.location);
    }
  };

  const handleRequesterChange = (employeeId: string) => {
    const emp = employees.find((e) => e.id === employeeId);
    if (emp) {
      setValue('requestedByName', emp.name);
      setValue('requesterPhone', emp.phone || '');
      setValue('requesterEmail', emp.email || '');
    }
  };

  const handleAssigneeChange = (employeeId: string) => {
    const emp = employees.find((e) => e.id === employeeId);
    if (emp) {
      setValue('assignedToName', emp.name);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Request Header */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <Wrench className="w-5 h-5 text-primary-600" />
          Request Information
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Request Number *
            </label>
            <Input
              {...register('requestNumber')}
              placeholder="e.g., MR-2024-001"
              error={errors.requestNumber?.message}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Request Date *
            </label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                type="date"
                {...register('requestDate')}
                className="pl-10"
                error={errors.requestDate?.message}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Request Type *
            </label>
            <Select {...register('requestType')}>
              {requestTypeOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Priority *
            </label>
            <Select {...register('priority')}>
              {priorityOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Status
            </label>
            <Select {...register('status')}>
              <option value="draft">Draft / ร่าง</option>
              <option value="submitted">Submitted / ยื่นขอ</option>
              <option value="approved">Approved / อนุมัติ</option>
              <option value="in_progress">In Progress / กำลังดำเนินการ</option>
              <option value="on_hold">On Hold / ระงับ</option>
              <option value="completed">Completed / เสร็จสิ้น</option>
              <option value="cancelled">Cancelled / ยกเลิก</option>
            </Select>
          </div>
        </div>
      </Card>

      {/* Asset Information */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <Settings className="w-5 h-5 text-primary-600" />
          Asset / Equipment Information
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="lg:col-span-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Asset / Equipment *
            </label>
            <Controller
              name="assetId"
              control={control}
              render={({ field }) => (
                <Select
                  {...field}
                  onChange={(e) => {
                    field.onChange(e);
                    handleAssetChange(e.target.value);
                  }}
                >
                  <option value="">Select Asset</option>
                  {assets.map((asset) => (
                    <option key={asset.id} value={asset.id}>
                      {asset.code} - {asset.name}
                    </option>
                  ))}
                </Select>
              )}
            />
            {errors.assetId && (
              <p className="text-sm text-red-500 mt-1">{errors.assetId.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Location
            </label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                {...register('assetLocation')}
                className="pl-10"
                placeholder="Location"
                readOnly
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Department
            </label>
            <Select {...register('departmentId')}>
              <option value="">Select Department</option>
              {departments.map((dept) => (
                <option key={dept.id} value={dept.id}>
                  {dept.name}
                </option>
              ))}
            </Select>
          </div>
        </div>
      </Card>

      {/* Problem Description */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-primary-600" />
          Problem Description
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Problem Category *
            </label>
            <Select {...register('problemCategory')}>
              {problemCategoryOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Last Known Good Date
            </label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                type="date"
                {...register('lastKnownGoodDate')}
                className="pl-10"
              />
            </div>
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Problem Description *
            </label>
            <Textarea
              {...register('problemDescription')}
              placeholder="Describe the problem in detail... (อธิบายปัญหาอย่างละเอียด)"
              rows={4}
              error={errors.problemDescription?.message}
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Symptoms Observed
            </label>
            <Textarea
              {...register('symptomsObserved')}
              placeholder="What symptoms were observed? (อาการที่พบ)"
              rows={3}
            />
          </div>
        </div>
      </Card>

      {/* Requester & Assignment */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <User className="w-5 h-5 text-primary-600" />
          Requester & Assignment
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Requester */}
          <div className="space-y-4">
            <h4 className="font-medium text-gray-900 dark:text-white">Requester</h4>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Requested By *
              </label>
              <Controller
                name="requestedById"
                control={control}
                render={({ field }) => (
                  <Select
                    {...field}
                    onChange={(e) => {
                      field.onChange(e);
                      handleRequesterChange(e.target.value);
                    }}
                  >
                    <option value="">Select Employee</option>
                    {employees.map((emp) => (
                      <option key={emp.id} value={emp.id}>
                        {emp.name} - {emp.department}
                      </option>
                    ))}
                  </Select>
                )}
              />
              {errors.requestedById && (
                <p className="text-sm text-red-500 mt-1">{errors.requestedById.message}</p>
              )}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Phone
                </label>
                <Input {...register('requesterPhone')} placeholder="Phone" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Email
                </label>
                <Input {...register('requesterEmail')} placeholder="Email" />
              </div>
            </div>
          </div>

          {/* Assignment */}
          <div className="space-y-4">
            <h4 className="font-medium text-gray-900 dark:text-white">Assignment</h4>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Assigned To
              </label>
              <Controller
                name="assignedToId"
                control={control}
                render={({ field }) => (
                  <Select
                    {...field}
                    onChange={(e) => {
                      field.onChange(e);
                      handleAssigneeChange(e.target.value);
                    }}
                  >
                    <option value="">Select Technician</option>
                    {employees.map((emp) => (
                      <option key={emp.id} value={emp.id}>
                        {emp.name}
                      </option>
                    ))}
                  </Select>
                )}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Maintenance Team
              </label>
              <Select {...register('teamId')}>
                <option value="">Select Team</option>
                {teams.map((team) => (
                  <option key={team.id} value={team.id}>
                    {team.name}
                  </option>
                ))}
              </Select>
            </div>
          </div>
        </div>
      </Card>

      {/* Schedule & Duration */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <Clock className="w-5 h-5 text-primary-600" />
          Schedule & Duration
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Scheduled Start
            </label>
            <Input type="datetime-local" {...register('scheduledStartDate')} />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Scheduled End
            </label>
            <Input type="datetime-local" {...register('scheduledEndDate')} />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Estimated Duration
            </label>
            <Controller
              name="estimatedDuration"
              control={control}
              render={({ field }) => (
                <Input
                  type="number"
                  {...field}
                  onChange={(e) => field.onChange(parseFloat(e.target.value) || undefined)}
                  placeholder="Duration"
                  min="0"
                  step="0.5"
                />
              )}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Duration Unit
            </label>
            <Select {...register('durationUnit')}>
              <option value="minutes">Minutes</option>
              <option value="hours">Hours</option>
              <option value="days">Days</option>
            </Select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Actual Start
            </label>
            <Input type="datetime-local" {...register('actualStartDate')} />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Actual End
            </label>
            <Input type="datetime-local" {...register('actualEndDate')} />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Downtime (Hours)
            </label>
            <Controller
              name="downtime"
              control={control}
              render={({ field }) => (
                <Input
                  type="number"
                  {...field}
                  onChange={(e) => field.onChange(parseFloat(e.target.value) || undefined)}
                  placeholder="0"
                  min="0"
                  step="0.5"
                />
              )}
            />
          </div>
        </div>
      </Card>

      {/* Work Details (shown when in_progress or completed) */}
      {(status === 'in_progress' || status === 'completed') && (
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-primary-600" />
            Work Details
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Root Cause
              </label>
              <Textarea
                {...register('rootCause')}
                placeholder="What was the root cause? (สาเหตุของปัญหา)"
                rows={3}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Action Taken
              </label>
              <Textarea
                {...register('actionTaken')}
                placeholder="What actions were taken? (การดำเนินการแก้ไข)"
                rows={3}
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Work Performed
              </label>
              <Textarea
                {...register('workPerformed')}
                placeholder="Describe all work performed... (รายละเอียดงานที่ทำ)"
                rows={4}
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Parts/Materials Used
              </label>
              <Textarea
                {...register('partsUsed')}
                placeholder="List parts and materials used... (อะไหล่/วัสดุที่ใช้)"
                rows={3}
              />
            </div>
          </div>
        </Card>
      )}

      {/* Cost */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <FileText className="w-5 h-5 text-primary-600" />
          Cost & Notes
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Estimated Cost
            </label>
            <Controller
              name="estimatedCost"
              control={control}
              render={({ field }) => (
                <Input
                  type="number"
                  {...field}
                  onChange={(e) => field.onChange(parseFloat(e.target.value) || undefined)}
                  placeholder="0.00"
                  min="0"
                  step="0.01"
                />
              )}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Actual Cost
            </label>
            <Controller
              name="actualCost"
              control={control}
              render={({ field }) => (
                <Input
                  type="number"
                  {...field}
                  onChange={(e) => field.onChange(parseFloat(e.target.value) || undefined)}
                  placeholder="0.00"
                  min="0"
                  step="0.01"
                />
              )}
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Remarks
            </label>
            <Textarea
              {...register('remarks')}
              placeholder="General remarks..."
              rows={3}
            />
          </div>

          <div className="lg:col-span-4">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Internal Notes
            </label>
            <Textarea
              {...register('internalNotes')}
              placeholder="Internal notes (not shown to requester)..."
              rows={3}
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
          {isLoading ? 'Saving...' : initialData ? 'Update Request' : 'Submit Request'}
        </Button>
      </div>
    </form>
  );
};

export default MaintenanceRequestForm;
