import React, { useState } from 'react';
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
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Briefcase,
  Building2,
  CreditCard,
  FileText,
  Shield,
  Users,
  GraduationCap,
  Heart,
  Upload,
  Camera,
} from 'lucide-react';

// Validation Schema
const employeeSchema = z.object({
  // Personal Information
  employeeId: z.string().min(1, 'Employee ID is required'),
  title: z.enum(['mr', 'mrs', 'ms', 'miss', 'dr']).optional(),
  firstNameEn: z.string().min(1, 'First name is required'),
  lastNameEn: z.string().min(1, 'Last name is required'),
  firstNameTh: z.string().optional(),
  lastNameTh: z.string().optional(),
  nickName: z.string().optional(),
  gender: z.enum(['male', 'female', 'other']).optional(),
  dateOfBirth: z.string().optional(),
  nationality: z.string().default('Thai'),
  religion: z.string().optional(),
  maritalStatus: z.enum(['single', 'married', 'divorced', 'widowed']).optional(),
  bloodType: z.enum(['A', 'B', 'AB', 'O', 'unknown']).optional(),
  
  // ID & Documents
  nationalId: z.string().optional(),
  passportNumber: z.string().optional(),
  workPermitNumber: z.string().optional(),
  drivingLicenseNumber: z.string().optional(),
  
  // Contact Information
  email: z.string().email('Invalid email address'),
  personalEmail: z.string().email().optional().or(z.literal('')),
  mobilePhone: z.string().min(1, 'Mobile phone is required'),
  homePhone: z.string().optional(),
  emergencyContactName: z.string().optional(),
  emergencyContactPhone: z.string().optional(),
  emergencyContactRelation: z.string().optional(),
  
  // Address
  currentAddress: z.string().optional(),
  currentCity: z.string().optional(),
  currentProvince: z.string().optional(),
  currentPostalCode: z.string().optional(),
  permanentAddress: z.string().optional(),
  permanentCity: z.string().optional(),
  permanentProvince: z.string().optional(),
  permanentPostalCode: z.string().optional(),
  
  // Employment Information
  employmentType: z.enum(['full_time', 'part_time', 'contract', 'intern', 'temporary']),
  departmentId: z.string().min(1, 'Department is required'),
  positionId: z.string().min(1, 'Position is required'),
  managerId: z.string().optional(),
  workLocation: z.string().optional(),
  hireDate: z.string().min(1, 'Hire date is required'),
  probationEndDate: z.string().optional(),
  confirmationDate: z.string().optional(),
  terminationDate: z.string().optional(),
  
  // Compensation
  salaryType: z.enum(['monthly', 'daily', 'hourly']).default('monthly'),
  baseSalary: z.number().min(0).default(0),
  bankName: z.string().optional(),
  bankAccountNumber: z.string().optional(),
  bankAccountName: z.string().optional(),
  
  // Tax & Social Security
  taxId: z.string().optional(),
  socialSecurityNumber: z.string().optional(),
  providentFundMember: z.boolean().default(false),
  providentFundRate: z.number().min(0).max(15).optional(),
  
  // Status
  status: z.enum(['active', 'probation', 'suspended', 'resigned', 'terminated']).default('active'),
  
  // Notes
  notes: z.string().optional(),
});

type EmployeeFormData = z.infer<typeof employeeSchema>;

interface Department {
  id: string;
  code: string;
  name: string;
}

interface Position {
  id: string;
  code: string;
  title: string;
}

interface Employee {
  id: string;
  employeeId: string;
  name: string;
}

interface EmployeeFormProps {
  initialData?: Partial<EmployeeFormData>;
  departments: Department[];
  positions: Position[];
  managers: Employee[];
  onSubmit: (data: EmployeeFormData) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export const EmployeeForm: React.FC<EmployeeFormProps> = ({
  initialData,
  departments,
  positions,
  managers,
  onSubmit,
  onCancel,
  isLoading = false,
}) => {
  const { t, i18n } = useTranslation();
  const [activeTab, setActiveTab] = useState<'personal' | 'contact' | 'employment' | 'financial'>('personal');

  const {
    register,
    handleSubmit,
    watch,
    control,
    setValue,
    formState: { errors },
  } = useForm<EmployeeFormData>({
    resolver: zodResolver(employeeSchema),
    defaultValues: {
      employeeId: '',
      title: undefined,
      firstNameEn: '',
      lastNameEn: '',
      firstNameTh: '',
      lastNameTh: '',
      nickName: '',
      gender: undefined,
      dateOfBirth: '',
      nationality: 'Thai',
      religion: '',
      maritalStatus: undefined,
      bloodType: undefined,
      nationalId: '',
      passportNumber: '',
      workPermitNumber: '',
      drivingLicenseNumber: '',
      email: '',
      personalEmail: '',
      mobilePhone: '',
      homePhone: '',
      emergencyContactName: '',
      emergencyContactPhone: '',
      emergencyContactRelation: '',
      currentAddress: '',
      currentCity: '',
      currentProvince: '',
      currentPostalCode: '',
      permanentAddress: '',
      permanentCity: '',
      permanentProvince: '',
      permanentPostalCode: '',
      employmentType: 'full_time',
      departmentId: '',
      positionId: '',
      managerId: '',
      workLocation: '',
      hireDate: '',
      probationEndDate: '',
      confirmationDate: '',
      terminationDate: '',
      salaryType: 'monthly',
      baseSalary: 0,
      bankName: '',
      bankAccountNumber: '',
      bankAccountName: '',
      taxId: '',
      socialSecurityNumber: '',
      providentFundMember: false,
      providentFundRate: 0,
      status: 'active',
      notes: '',
      ...initialData,
    },
  });

  const tabs = [
    { id: 'personal', label: 'Personal Info', icon: User },
    { id: 'contact', label: 'Contact & Address', icon: MapPin },
    { id: 'employment', label: 'Employment', icon: Briefcase },
    { id: 'financial', label: 'Financial', icon: CreditCard },
  ] as const;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Photo Upload */}
      <Card className="p-6">
        <div className="flex items-center gap-6">
          <div className="relative">
            <div className="w-28 h-28 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center overflow-hidden">
              <User className="w-12 h-12 text-gray-400" />
            </div>
            <button
              type="button"
              className="absolute bottom-0 right-0 p-2 bg-primary-600 text-white rounded-full hover:bg-primary-700"
            >
              <Camera className="w-4 h-4" />
            </button>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Employee Photo
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
              Upload a professional photo for identification
            </p>
            <Button type="button" variant="outline" size="sm">
              <Upload className="w-4 h-4 mr-1" />
              Upload Photo
            </Button>
          </div>
        </div>
      </Card>

      {/* Tabs */}
      <div className="border-b border-gray-200 dark:border-gray-700">
        <nav className="flex gap-4">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-3 border-b-2 font-medium text-sm transition-colors ${
                activeTab === tab.id
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Personal Information Tab */}
      {activeTab === 'personal' && (
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <User className="w-5 h-5 text-primary-600" />
            Personal Information
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Employee ID *
              </label>
              <Input
                {...register('employeeId')}
                placeholder="e.g., EMP-001"
                error={errors.employeeId?.message}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Title
              </label>
              <Select {...register('title')}>
                <option value="">Select</option>
                <option value="mr">Mr.</option>
                <option value="mrs">Mrs.</option>
                <option value="ms">Ms.</option>
                <option value="miss">Miss</option>
                <option value="dr">Dr.</option>
              </Select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                First Name (English) *
              </label>
              <Input
                {...register('firstNameEn')}
                placeholder="First name"
                error={errors.firstNameEn?.message}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Last Name (English) *
              </label>
              <Input
                {...register('lastNameEn')}
                placeholder="Last name"
                error={errors.lastNameEn?.message}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                ชื่อ (ไทย)
              </label>
              <Input
                {...register('firstNameTh')}
                placeholder="ชื่อจริง"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                นามสกุล (ไทย)
              </label>
              <Input
                {...register('lastNameTh')}
                placeholder="นามสกุล"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Nickname
              </label>
              <Input
                {...register('nickName')}
                placeholder="ชื่อเล่น"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Gender
              </label>
              <Select {...register('gender')}>
                <option value="">Select</option>
                <option value="male">Male / ชาย</option>
                <option value="female">Female / หญิง</option>
                <option value="other">Other / อื่นๆ</option>
              </Select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Date of Birth
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  type="date"
                  {...register('dateOfBirth')}
                  className="pl-10"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Nationality
              </label>
              <Input
                {...register('nationality')}
                placeholder="e.g., Thai"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Marital Status
              </label>
              <Select {...register('maritalStatus')}>
                <option value="">Select</option>
                <option value="single">Single / โสด</option>
                <option value="married">Married / สมรส</option>
                <option value="divorced">Divorced / หย่า</option>
                <option value="widowed">Widowed / หม้าย</option>
              </Select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Blood Type
              </label>
              <Select {...register('bloodType')}>
                <option value="">Select</option>
                <option value="A">A</option>
                <option value="B">B</option>
                <option value="AB">AB</option>
                <option value="O">O</option>
                <option value="unknown">Unknown</option>
              </Select>
            </div>

            <div className="lg:col-span-4 border-t border-gray-200 dark:border-gray-700 pt-4 mt-2">
              <h4 className="font-medium text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <Shield className="w-4 h-4" />
                Identity Documents
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    National ID
                  </label>
                  <Input
                    {...register('nationalId')}
                    placeholder="13 digits"
                    maxLength={13}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Passport Number
                  </label>
                  <Input
                    {...register('passportNumber')}
                    placeholder="Passport number"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Work Permit No.
                  </label>
                  <Input
                    {...register('workPermitNumber')}
                    placeholder="If applicable"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Driving License
                  </label>
                  <Input
                    {...register('drivingLicenseNumber')}
                    placeholder="License number"
                  />
                </div>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Contact & Address Tab */}
      {activeTab === 'contact' && (
        <div className="space-y-6">
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <Phone className="w-5 h-5 text-primary-600" />
              Contact Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Work Email *
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    type="email"
                    {...register('email')}
                    className="pl-10"
                    placeholder="work@company.com"
                    error={errors.email?.message}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Personal Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    type="email"
                    {...register('personalEmail')}
                    className="pl-10"
                    placeholder="personal@email.com"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Mobile Phone *
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    {...register('mobilePhone')}
                    className="pl-10"
                    placeholder="08X-XXX-XXXX"
                    error={errors.mobilePhone?.message}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Home Phone
                </label>
                <Input
                  {...register('homePhone')}
                  placeholder="02-XXX-XXXX"
                />
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
              <h4 className="font-medium text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <Heart className="w-4 h-4 text-red-500" />
                Emergency Contact
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Contact Name
                  </label>
                  <Input
                    {...register('emergencyContactName')}
                    placeholder="Full name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Contact Phone
                  </label>
                  <Input
                    {...register('emergencyContactPhone')}
                    placeholder="Phone number"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Relationship
                  </label>
                  <Input
                    {...register('emergencyContactRelation')}
                    placeholder="e.g., Spouse, Parent"
                  />
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-primary-600" />
              Address
            </h3>
            <div className="space-y-6">
              {/* Current Address */}
              <div>
                <h4 className="font-medium text-gray-900 dark:text-white mb-3">Current Address</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="lg:col-span-4">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Address
                    </label>
                    <Textarea
                      {...register('currentAddress')}
                      placeholder="House number, street, building..."
                      rows={2}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      City/District
                    </label>
                    <Input {...register('currentCity')} placeholder="City" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Province
                    </label>
                    <Input {...register('currentProvince')} placeholder="Province" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Postal Code
                    </label>
                    <Input {...register('currentPostalCode')} placeholder="10XXX" />
                  </div>
                </div>
              </div>

              {/* Permanent Address */}
              <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                <h4 className="font-medium text-gray-900 dark:text-white mb-3">Permanent Address</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="lg:col-span-4">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Address
                    </label>
                    <Textarea
                      {...register('permanentAddress')}
                      placeholder="House number, street, building..."
                      rows={2}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      City/District
                    </label>
                    <Input {...register('permanentCity')} placeholder="City" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Province
                    </label>
                    <Input {...register('permanentProvince')} placeholder="Province" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Postal Code
                    </label>
                    <Input {...register('permanentPostalCode')} placeholder="10XXX" />
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Employment Tab */}
      {activeTab === 'employment' && (
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-primary-600" />
            Employment Information
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Employment Type *
              </label>
              <Select {...register('employmentType')}>
                <option value="full_time">Full Time / พนักงานประจำ</option>
                <option value="part_time">Part Time / พาร์ทไทม์</option>
                <option value="contract">Contract / สัญญาจ้าง</option>
                <option value="intern">Intern / นักศึกษาฝึกงาน</option>
                <option value="temporary">Temporary / พนักงานชั่วคราว</option>
              </Select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Department *
              </label>
              <div className="relative">
                <Building2 className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Select {...register('departmentId')} className="pl-10">
                  <option value="">Select Department</option>
                  {departments.map((dept) => (
                    <option key={dept.id} value={dept.id}>
                      {dept.name}
                    </option>
                  ))}
                </Select>
              </div>
              {errors.departmentId && (
                <p className="text-sm text-red-500 mt-1">{errors.departmentId.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Position *
              </label>
              <Select {...register('positionId')}>
                <option value="">Select Position</option>
                {positions.map((pos) => (
                  <option key={pos.id} value={pos.id}>
                    {pos.title}
                  </option>
                ))}
              </Select>
              {errors.positionId && (
                <p className="text-sm text-red-500 mt-1">{errors.positionId.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Reports To
              </label>
              <div className="relative">
                <Users className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Select {...register('managerId')} className="pl-10">
                  <option value="">Select Manager</option>
                  {managers.map((mgr) => (
                    <option key={mgr.id} value={mgr.id}>
                      {mgr.name}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Work Location
              </label>
              <Input
                {...register('workLocation')}
                placeholder="e.g., Head Office, Factory"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Hire Date *
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  type="date"
                  {...register('hireDate')}
                  className="pl-10"
                  error={errors.hireDate?.message}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Probation End Date
              </label>
              <Input type="date" {...register('probationEndDate')} />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Confirmation Date
              </label>
              <Input type="date" {...register('confirmationDate')} />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Status
              </label>
              <Select {...register('status')}>
                <option value="active">Active / ทำงานอยู่</option>
                <option value="probation">Probation / ทดลองงาน</option>
                <option value="suspended">Suspended / พักงาน</option>
                <option value="resigned">Resigned / ลาออก</option>
                <option value="terminated">Terminated / เลิกจ้าง</option>
              </Select>
            </div>
          </div>
        </Card>
      )}

      {/* Financial Tab */}
      {activeTab === 'financial' && (
        <div className="space-y-6">
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-primary-600" />
              Compensation & Banking
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Salary Type
                </label>
                <Select {...register('salaryType')}>
                  <option value="monthly">Monthly / รายเดือน</option>
                  <option value="daily">Daily / รายวัน</option>
                  <option value="hourly">Hourly / รายชั่วโมง</option>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Base Salary
                </label>
                <Controller
                  name="baseSalary"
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
                  Bank Name
                </label>
                <Select {...register('bankName')}>
                  <option value="">Select Bank</option>
                  <option value="kbank">Kasikorn Bank (กสิกร)</option>
                  <option value="scb">Siam Commercial Bank (ไทยพาณิชย์)</option>
                  <option value="bbl">Bangkok Bank (กรุงเทพ)</option>
                  <option value="ktb">Krungthai Bank (กรุงไทย)</option>
                  <option value="bay">Bank of Ayudhya (กรุงศรี)</option>
                  <option value="tmb">TTB Bank (ทหารไทยธนชาต)</option>
                  <option value="other">Other</option>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Account Number
                </label>
                <Input
                  {...register('bankAccountNumber')}
                  placeholder="XXX-X-XXXXX-X"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Account Name
                </label>
                <Input
                  {...register('bankAccountName')}
                  placeholder="Account holder name"
                />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary-600" />
              Tax & Social Security
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Tax ID
                </label>
                <Input
                  {...register('taxId')}
                  placeholder="เลขประจำตัวผู้เสียภาษี"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Social Security No.
                </label>
                <Input
                  {...register('socialSecurityNumber')}
                  placeholder="เลขประกันสังคม"
                />
              </div>

              <div className="flex items-center gap-4 pt-6">
                <Controller
                  name="providentFundMember"
                  control={control}
                  render={({ field }) => (
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={field.value}
                        onChange={field.onChange}
                        className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                      />
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        Provident Fund Member
                      </span>
                    </label>
                  )}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  PF Contribution Rate (%)
                </label>
                <Controller
                  name="providentFundRate"
                  control={control}
                  render={({ field }) => (
                    <Input
                      type="number"
                      {...field}
                      onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                      placeholder="0"
                      min="0"
                      max="15"
                      step="0.5"
                    />
                  )}
                />
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Notes */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <FileText className="w-5 h-5 text-primary-600" />
          Additional Notes
        </h3>
        <Textarea
          {...register('notes')}
          placeholder="Enter any additional notes about this employee..."
          rows={4}
        />
      </Card>

      {/* Form Actions */}
      <div className="flex items-center justify-end gap-3 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Saving...' : initialData ? 'Update Employee' : 'Create Employee'}
        </Button>
      </div>
    </form>
  );
};

export default EmployeeForm;
