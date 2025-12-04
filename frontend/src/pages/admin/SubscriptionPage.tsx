import { useState } from 'react';
import {
  CreditCard,
  CheckCircle,
  Clock,
  AlertTriangle,
  Copy,
  Download,
  RefreshCw,
  Crown,
  Users,
  HardDrive,
  Calendar,
  QrCode,
} from 'lucide-react';
import { Button, Card, Modal } from '@/components/ui';

const SubscriptionPage = () => {
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);

  // Mock subscription data
  const subscription = {
    plan: 'Standard',
    status: 'active',
    price: 1500,
    startDate: '2024-01-01',
    endDate: '2024-02-01',
    daysRemaining: 17,
    autoRenew: true,
    features: {
      users: { used: 12, limit: 20 },
      storage: { used: 2.4, limit: 10, unit: 'GB' },
      modules: ['sales', 'inventory', 'production', 'purchase', 'accounting'],
    },
  };

  const paymentHistory = [
    { id: 1, date: '2024-01-01', amount: 1500, method: 'PromptPay', status: 'paid', ref: 'PAY-2024-0001' },
    { id: 2, date: '2023-12-01', amount: 1500, method: 'PromptPay', status: 'paid', ref: 'PAY-2023-0012' },
    { id: 3, date: '2023-11-01', amount: 1500, method: 'PromptPay', status: 'paid', ref: 'PAY-2023-0011' },
    { id: 4, date: '2023-10-01', amount: 1500, method: 'PromptPay', status: 'paid', ref: 'PAY-2023-0010' },
  ];

  const plans = [
    {
      name: 'Standard',
      price: 1500,
      features: ['ผู้ใช้งาน 20 คน', 'พื้นที่ 10 GB', 'โมดูลมาตรฐาน', 'Support ทางอีเมล'],
      current: true,
    },
    {
      name: 'Professional',
      price: 3500,
      features: ['ผู้ใช้งาน 50 คน', 'พื้นที่ 50 GB', 'โมดูลทั้งหมด', 'Support ทางโทรศัพท์', 'API Access'],
      current: false,
    },
    {
      name: 'Enterprise',
      price: 7500,
      features: ['ผู้ใช้งานไม่จำกัด', 'พื้นที่ 200 GB', 'โมดูลทั้งหมด', 'Priority Support 24/7', 'API Access', 'Custom Reports'],
      current: false,
    },
  ];

  const promptPayNumber = '0957341170';

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    // Show toast
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-secondary-900 dark:text-white">
            การสมัครสมาชิก
          </h1>
          <p className="text-secondary-600 dark:text-secondary-400">
            จัดการแพ็คเกจและการชำระเงิน
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => setShowHistoryModal(true)}>
            ประวัติการชำระ
          </Button>
          <Button onClick={() => setShowPaymentModal(true)}>
            ต่ออายุ / ชำระเงิน
          </Button>
        </div>
      </div>

      {/* Current Subscription */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Subscription Status */}
        <div className="lg:col-span-2">
          <Card padding="none">
            <div className="p-6 border-b border-secondary-200 dark:border-secondary-700">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-primary-100 dark:bg-primary-900/20 rounded-lg">
                    <Crown className="w-6 h-6 text-primary-600 dark:text-primary-400" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-secondary-900 dark:text-white">
                      แพ็คเกจ {subscription.plan}
                    </h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-success-100 text-success-800 dark:bg-success-900/20 dark:text-success-400 text-xs rounded-full">
                        <CheckCircle className="w-3 h-3" />
                        ใช้งานได้
                      </span>
                      {subscription.autoRenew && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-primary-100 text-primary-800 dark:bg-primary-900/20 dark:text-primary-400 text-xs rounded-full">
                          <RefreshCw className="w-3 h-3" />
                          ต่ออายุอัตโนมัติ
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-secondary-900 dark:text-white">
                    ฿{subscription.price.toLocaleString()}
                  </p>
                  <p className="text-sm text-secondary-500">/เดือน</p>
                </div>
              </div>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
                <div className="text-center p-4 bg-secondary-50 dark:bg-secondary-800/50 rounded-lg">
                  <Calendar className="w-5 h-5 mx-auto text-secondary-400 mb-2" />
                  <p className="text-sm text-secondary-500">เริ่มใช้งาน</p>
                  <p className="font-medium text-secondary-900 dark:text-white">
                    {new Date(subscription.startDate).toLocaleDateString('th-TH', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </p>
                </div>
                <div className="text-center p-4 bg-secondary-50 dark:bg-secondary-800/50 rounded-lg">
                  <Clock className="w-5 h-5 mx-auto text-secondary-400 mb-2" />
                  <p className="text-sm text-secondary-500">หมดอายุ</p>
                  <p className="font-medium text-secondary-900 dark:text-white">
                    {new Date(subscription.endDate).toLocaleDateString('th-TH', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </p>
                </div>
                <div className="text-center p-4 bg-secondary-50 dark:bg-secondary-800/50 rounded-lg">
                  <Users className="w-5 h-5 mx-auto text-secondary-400 mb-2" />
                  <p className="text-sm text-secondary-500">ผู้ใช้งาน</p>
                  <p className="font-medium text-secondary-900 dark:text-white">
                    {subscription.features.users.used} / {subscription.features.users.limit}
                  </p>
                </div>
                <div className="text-center p-4 bg-secondary-50 dark:bg-secondary-800/50 rounded-lg">
                  <HardDrive className="w-5 h-5 mx-auto text-secondary-400 mb-2" />
                  <p className="text-sm text-secondary-500">พื้นที่ใช้งาน</p>
                  <p className="font-medium text-secondary-900 dark:text-white">
                    {subscription.features.storage.used} / {subscription.features.storage.limit} {subscription.features.storage.unit}
                  </p>
                </div>
              </div>

              {/* Usage Bars */}
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-secondary-600 dark:text-secondary-400">ผู้ใช้งาน</span>
                    <span className="text-secondary-900 dark:text-white">
                      {subscription.features.users.used} / {subscription.features.users.limit} คน
                    </span>
                  </div>
                  <div className="h-2 bg-secondary-200 dark:bg-secondary-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary-500 rounded-full"
                      style={{
                        width: `${(subscription.features.users.used / subscription.features.users.limit) * 100}%`,
                      }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-secondary-600 dark:text-secondary-400">พื้นที่จัดเก็บ</span>
                    <span className="text-secondary-900 dark:text-white">
                      {subscription.features.storage.used} / {subscription.features.storage.limit} GB
                    </span>
                  </div>
                  <div className="h-2 bg-secondary-200 dark:bg-secondary-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-accent-500 rounded-full"
                      style={{
                        width: `${(subscription.features.storage.used / subscription.features.storage.limit) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Days Remaining Alert */}
              {subscription.daysRemaining <= 7 && (
                <div className="mt-6 p-4 bg-warning-50 dark:bg-warning-900/20 border border-warning-200 dark:border-warning-800 rounded-lg">
                  <div className="flex items-center gap-3">
                    <AlertTriangle className="w-5 h-5 text-warning-600 dark:text-warning-400" />
                    <div>
                      <p className="font-medium text-warning-800 dark:text-warning-200">
                        แพ็คเกจจะหมดอายุใน {subscription.daysRemaining} วัน
                      </p>
                      <p className="text-sm text-warning-600 dark:text-warning-400">
                        กรุณาชำระเงินเพื่อต่ออายุก่อนวันหมดอายุ
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Quick Payment */}
        <div>
          <Card padding="none">
            <div className="p-6 border-b border-secondary-200 dark:border-secondary-700">
              <h3 className="font-semibold text-secondary-900 dark:text-white">
                ชำระเงินด่วน
              </h3>
            </div>
            <div className="p-6 text-center">
              <div className="w-48 h-48 mx-auto bg-white p-4 rounded-lg shadow-sm mb-4">
                {/* QR Code Placeholder */}
                <div className="w-full h-full bg-secondary-100 dark:bg-secondary-700 rounded flex items-center justify-center">
                  <QrCode className="w-24 h-24 text-secondary-400" />
                </div>
              </div>
              <p className="text-sm text-secondary-600 dark:text-secondary-400 mb-2">
                สแกน QR Code เพื่อชำระผ่าน PromptPay
              </p>
              <div className="flex items-center justify-center gap-2 p-3 bg-secondary-100 dark:bg-secondary-700 rounded-lg">
                <span className="font-mono text-lg font-medium text-secondary-900 dark:text-white">
                  {promptPayNumber}
                </span>
                <button
                  onClick={() => copyToClipboard(promptPayNumber)}
                  className="p-1 hover:bg-secondary-200 dark:hover:bg-secondary-600 rounded"
                >
                  <Copy className="w-4 h-4 text-secondary-500" />
                </button>
              </div>
              <p className="mt-4 text-2xl font-bold text-secondary-900 dark:text-white">
                ฿{subscription.price.toLocaleString()}
              </p>
              <p className="text-sm text-secondary-500">ต่อเดือน</p>
              <Button className="w-full mt-4" onClick={() => setShowPaymentModal(true)}>
                แจ้งชำระเงิน
              </Button>
            </div>
          </Card>
        </div>
      </div>

      {/* Available Plans */}
      <div>
        <h2 className="text-lg font-semibold text-secondary-900 dark:text-white mb-4">
          แพ็คเกจทั้งหมด
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {plans.map((plan) => (
            <Card
              key={plan.name}
              padding="none"
              className={plan.current ? 'ring-2 ring-primary-500' : ''}
            >
              <div className="p-6">
                {plan.current && (
                  <span className="inline-block px-2 py-1 bg-primary-100 text-primary-800 dark:bg-primary-900/20 dark:text-primary-400 text-xs font-medium rounded mb-3">
                    แพ็คเกจปัจจุบัน
                  </span>
                )}
                <h3 className="text-xl font-bold text-secondary-900 dark:text-white">
                  {plan.name}
                </h3>
                <div className="mt-4 mb-6">
                  <span className="text-3xl font-bold text-secondary-900 dark:text-white">
                    ฿{plan.price.toLocaleString()}
                  </span>
                  <span className="text-secondary-500">/เดือน</span>
                </div>
                <ul className="space-y-3 mb-6">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-center gap-2 text-sm">
                      <CheckCircle className="w-4 h-4 text-success-500" />
                      <span className="text-secondary-600 dark:text-secondary-400">
                        {feature}
                      </span>
                    </li>
                  ))}
                </ul>
                <Button
                  variant={plan.current ? 'outline' : 'primary'}
                  className="w-full"
                  disabled={plan.current}
                >
                  {plan.current ? 'ใช้งานอยู่' : 'อัพเกรด'}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Payment Modal */}
      <Modal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        title="ชำระเงิน / ต่ออายุ"
        size="lg"
      >
        <div className="space-y-6">
          <div className="text-center">
            <p className="text-secondary-600 dark:text-secondary-400 mb-4">
              สแกน QR Code หรือโอนเงินไปยังเลขบัญชี PromptPay ด้านล่าง
            </p>
            <div className="w-64 h-64 mx-auto bg-white p-4 rounded-lg shadow-lg mb-4">
              <div className="w-full h-full bg-secondary-100 rounded flex items-center justify-center">
                <QrCode className="w-32 h-32 text-secondary-400" />
              </div>
            </div>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-secondary-100 dark:bg-secondary-700 rounded-lg">
              <span className="text-sm text-secondary-600 dark:text-secondary-400">PromptPay:</span>
              <span className="font-mono text-xl font-bold text-secondary-900 dark:text-white">
                {promptPayNumber}
              </span>
              <button
                onClick={() => copyToClipboard(promptPayNumber)}
                className="p-1 hover:bg-secondary-200 dark:hover:bg-secondary-600 rounded"
              >
                <Copy className="w-4 h-4" />
              </button>
            </div>
            <p className="mt-4 text-3xl font-bold text-primary-600 dark:text-primary-400">
              ฿{subscription.price.toLocaleString()}
            </p>
          </div>

          <div className="border-t border-secondary-200 dark:border-secondary-700 pt-6">
            <p className="text-sm text-secondary-600 dark:text-secondary-400 mb-4">
              หลังจากชำระเงินแล้ว กรุณาอัพโหลดหลักฐานการชำระเงิน หรือแจ้งทาง Line: @erpsystem
            </p>
            <div className="flex items-center gap-3">
              <Button variant="outline" className="flex-1">
                <Download className="w-4 h-4 mr-2" />
                อัพโหลดสลิป
              </Button>
              <Button className="flex-1">
                แจ้งชำระเงิน
              </Button>
            </div>
          </div>
        </div>
      </Modal>

      {/* Payment History Modal */}
      <Modal
        isOpen={showHistoryModal}
        onClose={() => setShowHistoryModal(false)}
        title="ประวัติการชำระเงิน"
        size="lg"
      >
        <div className="space-y-4">
          {paymentHistory.map((payment) => (
            <div
              key={payment.id}
              className="flex items-center justify-between p-4 bg-secondary-50 dark:bg-secondary-800/50 rounded-lg"
            >
              <div className="flex items-center gap-4">
                <div className="p-2 bg-success-100 dark:bg-success-900/20 rounded-full">
                  <CheckCircle className="w-5 h-5 text-success-600 dark:text-success-400" />
                </div>
                <div>
                  <p className="font-medium text-secondary-900 dark:text-white">
                    {payment.ref}
                  </p>
                  <p className="text-sm text-secondary-500">
                    {new Date(payment.date).toLocaleDateString('th-TH', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                    {' • '}
                    {payment.method}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-bold text-secondary-900 dark:text-white">
                  ฿{payment.amount.toLocaleString()}
                </p>
                <span className="text-xs px-2 py-0.5 bg-success-100 text-success-800 dark:bg-success-900/20 dark:text-success-400 rounded">
                  ชำระแล้ว
                </span>
              </div>
            </div>
          ))}
        </div>
      </Modal>
    </div>
  );
};

export default SubscriptionPage;
