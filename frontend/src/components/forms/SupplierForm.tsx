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
  Building2,
  Mail,
  Phone,
  MapPin,
  Globe,
  FileText,
  CreditCard,
  User,
  Truck,
  Star,
  Tag,
} from 'lucide-react';

// Validation Schema
const supplierSchema = z.object({
  supplierCode: z.string().min(1, 'Supplier code is required'),
  supplierType: z.enum(['manufacturer', 'distributor', 'wholesaler', 'service_provider']),
  companyName: z.string().min(1, 'Company name is required'),
  companyNameTh: z.string().optional(),
  taxId: z.string().optional(),
  // Contact Info
  contactPerson: z.string().min(1, 'Contact person is required'),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(1, 'Phone number is required'),
  fax: z.string().optional(),
  website: z.string().optional(),
  // Address
  address: z.string().min(1, 'Address is required'),
  city: z.string().min(1, 'City is required'),
  state: z.string().optional(),
  postalCode: z.string().min(1, 'Postal code is required'),
  country: z.string().min(1, 'Country is required'),
  // Financial
  currency: z.string().default('THB'),
  paymentTerms: z.string().optional(),
  creditLimit: z.number().min(0).default(0),
  // Additional
  leadTimeDays: z.number().min(0).default(0),
  minimumOrderValue: z.number().min(0).default(0),
  rating: z.number().min(1).max(5).optional(),
  categories: z.array(z.string()).optional(),
  notes: z.string().optional(),
  isActive: z.boolean().default(true),
  isPreferred: z.boolean().default(false),
});

type SupplierFormData = z.infer<typeof supplierSchema>;

interface SupplierFormProps {
  initialData?: Partial<SupplierFormData>;
  onSubmit: (data: SupplierFormData) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

const supplierTypeOptions = [
  { value: 'manufacturer', label: 'Manufacturer', labelTh: 'ผู้ผลิต' },
  { value: 'distributor', label: 'Distributor', labelTh: 'ตัวแทนจำหน่าย' },
  { value: 'wholesaler', label: 'Wholesaler', labelTh: 'ผู้ค้าส่ง' },
  { value: 'service_provider', label: 'Service Provider', labelTh: 'ผู้ให้บริการ' },
];

const categoryOptions = [
  { value: 'raw_materials', label: 'Raw Materials' },
  { value: 'packaging', label: 'Packaging' },
  { value: 'equipment', label: 'Equipment' },
  { value: 'consumables', label: 'Consumables' },
  { value: 'services', label: 'Services' },
  { value: 'maintenance', label: 'Maintenance' },
  { value: 'office_supplies', label: 'Office Supplies' },
  { value: 'other', label: 'Other' },
];

export const SupplierForm: React.FC<SupplierFormProps> = ({
  initialData,
  onSubmit,
  onCancel,
  isLoading = false,
}) => {
  const { t, i18n } = useTranslation();

  const {
    register,
    handleSubmit,
    watch,
    control,
    formState: { errors },
  } = useForm<SupplierFormData>({
    resolver: zodResolver(supplierSchema),
    defaultValues: {
      supplierCode: '',
      supplierType: 'manufacturer',
      companyName: '',
      companyNameTh: '',
      taxId: '',
      contactPerson: '',
      email: '',
      phone: '',
      fax: '',
      website: '',
      address: '',
      city: '',
      state: '',
      postalCode: '',
      country: 'Thailand',
      currency: 'THB',
      paymentTerms: 'net30',
      creditLimit: 0,
      leadTimeDays: 7,
      minimumOrderValue: 0,
      rating: undefined,
      categories: [],
      notes: '',
      isActive: true,
      isPreferred: false,
      ...initialData,
    },
  });

  const rating = watch('rating');

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Basic Information */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <Building2 className="w-5 h-5 text-primary-600" />
          Company Information
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Supplier Code *
            </label>
            <Input
              {...register('supplierCode')}
              placeholder="e.g., SUP-001"
              error={errors.supplierCode?.message}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Supplier Type *
            </label>
            <Select {...register('supplierType')}>
              {supplierTypeOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {i18n.language === 'th' ? option.labelTh : option.label}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Tax ID
            </label>
            <div className="relative">
              <CreditCard className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                {...register('taxId')}
                placeholder="Tax identification number"
                className="pl-10"
              />
            </div>
          </div>

          <div className="lg:col-span-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Company Name (English) *
            </label>
            <Input
              {...register('companyName')}
              placeholder="Enter company name"
              error={errors.companyName?.message}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Company Name (Thai)
            </label>
            <Input
              {...register('companyNameTh')}
              placeholder="กรอกชื่อบริษัทภาษาไทย"
            />
          </div>
        </div>
      </Card>

      {/* Contact Information */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <User className="w-5 h-5 text-primary-600" />
          Contact Information
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Contact Person *
            </label>
            <Input
              {...register('contactPerson')}
              placeholder="Primary contact name"
              error={errors.contactPerson?.message}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Email *
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                {...register('email')}
                type="email"
                placeholder="email@company.com"
                className="pl-10"
                error={errors.email?.message}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Phone *
            </label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                {...register('phone')}
                placeholder="02-XXX-XXXX"
                className="pl-10"
                error={errors.phone?.message}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Fax
            </label>
            <Input
              {...register('fax')}
              placeholder="02-XXX-XXXX"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Website
            </label>
            <div className="relative">
              <Globe className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                {...register('website')}
                placeholder="https://www.example.com"
                className="pl-10"
              />
            </div>
          </div>
        </div>
      </Card>

      {/* Address */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <MapPin className="w-5 h-5 text-primary-600" />
          Address
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Address *
            </label>
            <Textarea
              {...register('address')}
              placeholder="Enter full address"
              rows={2}
              error={errors.address?.message}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              City *
            </label>
            <Input
              {...register('city')}
              placeholder="Enter city"
              error={errors.city?.message}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              State/Province
            </label>
            <Input
              {...register('state')}
              placeholder="Enter state/province"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Postal Code *
            </label>
            <Input
              {...register('postalCode')}
              placeholder="Enter postal code"
              error={errors.postalCode?.message}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Country *
            </label>
            <Select {...register('country')}>
              <option value="Thailand">Thailand</option>
              <option value="China">China</option>
              <option value="Japan">Japan</option>
              <option value="South Korea">South Korea</option>
              <option value="Taiwan">Taiwan</option>
              <option value="Singapore">Singapore</option>
              <option value="Malaysia">Malaysia</option>
              <option value="Vietnam">Vietnam</option>
              <option value="Germany">Germany</option>
              <option value="USA">United States</option>
              <option value="Other">Other</option>
            </Select>
          </div>
        </div>
      </Card>

      {/* Financial & Purchasing */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <Truck className="w-5 h-5 text-primary-600" />
          Purchasing & Financial
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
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
              Credit Limit
            </label>
            <Controller
              name="creditLimit"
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
                  placeholder="7"
                  min="0"
                />
              )}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Minimum Order Value
            </label>
            <Controller
              name="minimumOrderValue"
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
              Rating
            </label>
            <div className="flex items-center gap-1 pt-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <Controller
                  key={star}
                  name="rating"
                  control={control}
                  render={({ field }) => (
                    <button
                      type="button"
                      onClick={() => field.onChange(star)}
                      className="focus:outline-none"
                    >
                      <Star
                        className={`w-6 h-6 ${
                          rating && star <= rating
                            ? 'text-yellow-400 fill-yellow-400'
                            : 'text-gray-300'
                        }`}
                      />
                    </button>
                  )}
                />
              ))}
            </div>
          </div>

          <div className="lg:col-span-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Categories
            </label>
            <div className="flex flex-wrap gap-2">
              {categoryOptions.map((category) => (
                <label
                  key={category.value}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 dark:bg-gray-700 rounded-full cursor-pointer hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                >
                  <input
                    type="checkbox"
                    {...register('categories')}
                    value={category.value}
                    className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                  />
                  <span className="text-sm">{category.label}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </Card>

      {/* Notes & Status */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <FileText className="w-5 h-5 text-primary-600" />
          Additional Information
        </h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Notes
            </label>
            <Textarea
              {...register('notes')}
              placeholder="Enter any additional notes about this supplier..."
              rows={4}
            />
          </div>

          <div className="flex items-center gap-6">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                {...register('isActive')}
                className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Active Supplier
              </span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                {...register('isPreferred')}
                className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-1">
                <Star className="w-4 h-4 text-yellow-500" />
                Preferred Supplier
              </span>
            </label>
          </div>
        </div>
      </Card>

      {/* Form Actions */}
      <div className="flex items-center justify-end gap-3 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Saving...' : initialData ? 'Update Supplier' : 'Create Supplier'}
        </Button>
      </div>
    </form>
  );
};

export default SupplierForm;
