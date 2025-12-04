import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAppDispatch, useAppSelector } from '@/store';
import { register as registerAction } from '@/store/slices/authSlice';
import toast from 'react-hot-toast';
import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline';

const registerSchema = z
  .object({
    companyCode: z.string().min(2, 'รหัสบริษัทต้องมีอย่างน้อย 2 ตัวอักษร').max(20),
    companyName: z.string().min(2, 'ชื่อบริษัทต้องมีอย่างน้อย 2 ตัวอักษร'),
    companyNameTh: z.string().optional(),
    taxId: z.string().optional(),
    address: z.string().optional(),
    firstName: z.string().min(2, 'ชื่อต้องมีอย่างน้อย 2 ตัวอักษร'),
    lastName: z.string().min(2, 'นามสกุลต้องมีอย่างน้อย 2 ตัวอักษร'),
    email: z.string().email('กรุณากรอกอีเมลที่ถูกต้อง'),
    phone: z.string().optional(),
    password: z.string().min(6, 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร'),
    confirmPassword: z.string(),
    acceptTerms: z.boolean().refine((val) => val === true, {
      message: 'กรุณายอมรับข้อกำหนดและเงื่อนไข',
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'รหัสผ่านไม่ตรงกัน',
    path: ['confirmPassword'],
  });

type RegisterForm = z.infer<typeof registerSchema>;

const RegisterPage = () => {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const { isLoading, error } = useAppSelector((state) => state.auth);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [step, setStep] = useState(1);

  const {
    register,
    handleSubmit,
    formState: { errors },
    trigger,
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      companyCode: '',
      companyName: '',
      companyNameTh: '',
      taxId: '',
      address: '',
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
      acceptTerms: false,
    },
  });

  const nextStep = async () => {
    const fieldsToValidate =
      step === 1
        ? ['companyCode', 'companyName']
        : step === 2
        ? ['firstName', 'lastName', 'email', 'phone']
        : [];
    
    const isValid = await trigger(fieldsToValidate as any);
    if (isValid) {
      setStep((prev) => Math.min(prev + 1, 3));
    }
  };

  const prevStep = () => {
    setStep((prev) => Math.max(prev - 1, 1));
  };

  const onSubmit = async (data: RegisterForm) => {
    const result = await dispatch(
      registerAction({
        email: data.email,
        password: data.password,
        firstName: data.firstName,
        lastName: data.lastName,
        phone: data.phone,
        companyCode: data.companyCode,
        companyName: data.companyName,
        companyNameTh: data.companyNameTh,
        taxId: data.taxId,
        address: data.address,
      })
    );
    if (registerAction.fulfilled.match(result)) {
      toast.success(t('auth.registerSuccess'));
    }
  };

  return (
    <div>
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-secondary-900 dark:text-white">
          {t('auth.register')}
        </h2>
        <p className="mt-2 text-secondary-600 dark:text-secondary-400">
          สร้างบัญชีบริษัทของคุณ
        </p>
      </div>

      {/* Step Indicator */}
      <div className="flex items-center justify-center mb-6">
        {[1, 2, 3].map((s) => (
          <div key={s} className="flex items-center">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                s === step
                  ? 'bg-primary-600 text-white'
                  : s < step
                  ? 'bg-success-500 text-white'
                  : 'bg-secondary-200 dark:bg-secondary-600 text-secondary-600 dark:text-secondary-400'
              }`}
            >
              {s < step ? '✓' : s}
            </div>
            {s < 3 && (
              <div
                className={`w-12 h-1 ${
                  s < step ? 'bg-success-500' : 'bg-secondary-200 dark:bg-secondary-600'
                }`}
              />
            )}
          </div>
        ))}
      </div>

      {error && (
        <div className="mb-4 p-4 bg-danger-50 dark:bg-danger-900/20 border border-danger-200 dark:border-danger-800 rounded-lg">
          <p className="text-sm text-danger-700 dark:text-danger-400">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Step 1: Company Information */}
        {step === 1 && (
          <>
            <div>
              <label htmlFor="companyCode" className="label">
                {t('auth.companyCode')} *
              </label>
              <input
                id="companyCode"
                type="text"
                {...register('companyCode')}
                className={errors.companyCode ? 'input-error' : 'input'}
                placeholder="เช่น ABC, COMPANY01"
              />
              {errors.companyCode && (
                <p className="error-text">{errors.companyCode.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="companyName" className="label">
                {t('auth.companyName')} (English) *
              </label>
              <input
                id="companyName"
                type="text"
                {...register('companyName')}
                className={errors.companyName ? 'input-error' : 'input'}
                placeholder="Company Name"
              />
              {errors.companyName && (
                <p className="error-text">{errors.companyName.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="companyNameTh" className="label">
                ชื่อบริษัท (ไทย)
              </label>
              <input
                id="companyNameTh"
                type="text"
                {...register('companyNameTh')}
                className="input"
                placeholder="บริษัท ทดสอบ จำกัด"
              />
            </div>

            <div>
              <label htmlFor="taxId" className="label">
                เลขประจำตัวผู้เสียภาษี
              </label>
              <input
                id="taxId"
                type="text"
                {...register('taxId')}
                className="input"
                placeholder="1234567890123"
              />
            </div>
          </>
        )}

        {/* Step 2: User Information */}
        {step === 2 && (
          <>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="firstName" className="label">
                  {t('auth.firstName')} *
                </label>
                <input
                  id="firstName"
                  type="text"
                  {...register('firstName')}
                  className={errors.firstName ? 'input-error' : 'input'}
                  placeholder="ชื่อ"
                />
                {errors.firstName && (
                  <p className="error-text">{errors.firstName.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="lastName" className="label">
                  {t('auth.lastName')} *
                </label>
                <input
                  id="lastName"
                  type="text"
                  {...register('lastName')}
                  className={errors.lastName ? 'input-error' : 'input'}
                  placeholder="นามสกุล"
                />
                {errors.lastName && (
                  <p className="error-text">{errors.lastName.message}</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="email" className="label">
                {t('auth.email')} *
              </label>
              <input
                id="email"
                type="email"
                {...register('email')}
                className={errors.email ? 'input-error' : 'input'}
                placeholder="your@email.com"
              />
              {errors.email && <p className="error-text">{errors.email.message}</p>}
            </div>

            <div>
              <label htmlFor="phone" className="label">
                {t('auth.phone')}
              </label>
              <input
                id="phone"
                type="tel"
                {...register('phone')}
                className="input"
                placeholder="0812345678"
              />
            </div>
          </>
        )}

        {/* Step 3: Password */}
        {step === 3 && (
          <>
            <div>
              <label htmlFor="password" className="label">
                {t('auth.password')} *
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  {...register('password')}
                  className={errors.password ? 'input-error pr-10' : 'input pr-10'}
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-secondary-400 hover:text-secondary-600"
                >
                  {showPassword ? (
                    <EyeSlashIcon className="w-5 h-5" />
                  ) : (
                    <EyeIcon className="w-5 h-5" />
                  )}
                </button>
              </div>
              {errors.password && <p className="error-text">{errors.password.message}</p>}
            </div>

            <div>
              <label htmlFor="confirmPassword" className="label">
                {t('auth.confirmPassword')} *
              </label>
              <div className="relative">
                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  {...register('confirmPassword')}
                  className={errors.confirmPassword ? 'input-error pr-10' : 'input pr-10'}
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-secondary-400 hover:text-secondary-600"
                >
                  {showConfirmPassword ? (
                    <EyeSlashIcon className="w-5 h-5" />
                  ) : (
                    <EyeIcon className="w-5 h-5" />
                  )}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="error-text">{errors.confirmPassword.message}</p>
              )}
            </div>

            <div>
              <label className="flex items-start gap-2">
                <input
                  type="checkbox"
                  {...register('acceptTerms')}
                  className="mt-1 w-4 h-4 rounded border-secondary-300 text-primary-600 focus:ring-primary-500"
                />
                <span className="text-sm text-secondary-600 dark:text-secondary-400">
                  ฉันยอมรับ{' '}
                  <a href="#" className="text-primary-600 hover:underline">
                    ข้อกำหนดและเงื่อนไข
                  </a>{' '}
                  และ{' '}
                  <a href="#" className="text-primary-600 hover:underline">
                    นโยบายความเป็นส่วนตัว
                  </a>
                </span>
              </label>
              {errors.acceptTerms && (
                <p className="error-text">{errors.acceptTerms.message}</p>
              )}
            </div>

            {/* Pricing Info */}
            <div className="p-4 bg-primary-50 dark:bg-primary-900/20 rounded-lg">
              <p className="text-sm text-primary-700 dark:text-primary-400">
                🎉 ทดลองใช้ฟรี 14 วัน!
              </p>
              <p className="text-xs text-primary-600 dark:text-primary-500 mt-1">
                หลังหมดระยะเวลาทดลอง ฿1,500/เดือน ชำระผ่าน PromptPay
              </p>
            </div>
          </>
        )}

        {/* Navigation Buttons */}
        <div className="flex gap-3">
          {step > 1 && (
            <button type="button" onClick={prevStep} className="btn-secondary flex-1">
              ย้อนกลับ
            </button>
          )}
          {step < 3 ? (
            <button type="button" onClick={nextStep} className="btn-primary flex-1">
              ถัดไป
            </button>
          ) : (
            <button type="submit" disabled={isLoading} className="btn-primary flex-1">
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  <span>กำลังลงทะเบียน...</span>
                </div>
              ) : (
                t('auth.register')
              )}
            </button>
          )}
        </div>
      </form>

      <div className="mt-6 text-center">
        <p className="text-secondary-600 dark:text-secondary-400">
          มีบัญชีอยู่แล้ว?{' '}
          <Link
            to="/login"
            className="text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300 font-medium"
          >
            {t('auth.login')}
          </Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;
