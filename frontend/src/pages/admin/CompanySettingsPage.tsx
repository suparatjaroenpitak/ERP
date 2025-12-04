import { useState } from 'react';
import {
  Building2,
  MapPin,
  Phone,
  Mail,
  Globe,
  FileText,
  Camera,
  Save,
  Upload,
} from 'lucide-react';
import { Button, Input, Select, Textarea, Card } from '@/components/ui';

const CompanySettingsPage = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('general');

  // Mock company data
  const companyData = {
    name: 'บริษัท ตัวอย่าง จำกัด',
    nameEn: 'Example Company Co., Ltd.',
    taxId: '0123456789012',
    registrationNo: '0123456789012',
    branchNo: '00000',
    address: '123 ถนนสุขุมวิท แขวงคลองเตย เขตคลองเตย',
    district: 'คลองเตย',
    province: 'กรุงเทพมหานคร',
    postalCode: '10110',
    country: 'ไทย',
    phone: '02-123-4567',
    fax: '02-123-4568',
    email: 'contact@example.co.th',
    website: 'https://www.example.co.th',
    logo: null,
  };

  const tabs = [
    { id: 'general', label: 'ข้อมูลทั่วไป', icon: Building2 },
    { id: 'address', label: 'ที่อยู่', icon: MapPin },
    { id: 'contact', label: 'ติดต่อ', icon: Phone },
    { id: 'documents', label: 'เอกสาร', icon: FileText },
  ];

  const handleSave = async () => {
    setIsLoading(true);
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setIsLoading(false);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-secondary-900 dark:text-white">
            ตั้งค่าบริษัท
          </h1>
          <p className="text-secondary-600 dark:text-secondary-400">
            จัดการข้อมูลบริษัทและการตั้งค่าต่างๆ
          </p>
        </div>
        <Button leftIcon={<Save className="w-4 h-4" />} onClick={handleSave} loading={isLoading}>
          บันทึกการเปลี่ยนแปลง
        </Button>
      </div>

      {/* Tabs */}
      <div className="border-b border-secondary-200 dark:border-secondary-700">
        <nav className="flex gap-4 -mb-px">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-primary-600 text-primary-600 dark:text-primary-400'
                    : 'border-transparent text-secondary-500 hover:text-secondary-700 hover:border-secondary-300 dark:hover:text-secondary-300'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {activeTab === 'general' && (
            <Card>
              <Card.Header>
                <h3 className="font-semibold text-secondary-900 dark:text-white">
                  ข้อมูลทั่วไป
                </h3>
              </Card.Header>
              <Card.Body>
                <div className="space-y-4">
                  <Input
                    label="ชื่อบริษัท (ภาษาไทย)"
                    defaultValue={companyData.name}
                    required
                  />
                  <Input
                    label="ชื่อบริษัท (English)"
                    defaultValue={companyData.nameEn}
                  />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input
                      label="เลขประจำตัวผู้เสียภาษี"
                      defaultValue={companyData.taxId}
                      required
                    />
                    <Input
                      label="เลขทะเบียนนิติบุคคล"
                      defaultValue={companyData.registrationNo}
                    />
                  </div>
                  <Input
                    label="รหัสสาขา"
                    defaultValue={companyData.branchNo}
                    helperText="00000 สำหรับสำนักงานใหญ่"
                  />
                </div>
              </Card.Body>
            </Card>
          )}

          {activeTab === 'address' && (
            <Card>
              <Card.Header>
                <h3 className="font-semibold text-secondary-900 dark:text-white">
                  ที่อยู่บริษัท
                </h3>
              </Card.Header>
              <Card.Body>
                <div className="space-y-4">
                  <Textarea
                    label="ที่อยู่"
                    defaultValue={companyData.address}
                    rows={3}
                  />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input
                      label="เขต/อำเภอ"
                      defaultValue={companyData.district}
                    />
                    <Input
                      label="จังหวัด"
                      defaultValue={companyData.province}
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input
                      label="รหัสไปรษณีย์"
                      defaultValue={companyData.postalCode}
                    />
                    <Select
                      label="ประเทศ"
                      options={[
                        { value: 'TH', label: 'ไทย' },
                        { value: 'US', label: 'United States' },
                        { value: 'SG', label: 'Singapore' },
                      ]}
                      defaultValue="TH"
                    />
                  </div>
                </div>
              </Card.Body>
            </Card>
          )}

          {activeTab === 'contact' && (
            <Card>
              <Card.Header>
                <h3 className="font-semibold text-secondary-900 dark:text-white">
                  ข้อมูลติดต่อ
                </h3>
              </Card.Header>
              <Card.Body>
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input
                      label="โทรศัพท์"
                      defaultValue={companyData.phone}
                      leftIcon={<Phone className="w-4 h-4" />}
                    />
                    <Input
                      label="แฟกซ์"
                      defaultValue={companyData.fax}
                    />
                  </div>
                  <Input
                    label="อีเมล"
                    type="email"
                    defaultValue={companyData.email}
                    leftIcon={<Mail className="w-4 h-4" />}
                  />
                  <Input
                    label="เว็บไซต์"
                    defaultValue={companyData.website}
                    leftIcon={<Globe className="w-4 h-4" />}
                  />
                </div>
              </Card.Body>
            </Card>
          )}

          {activeTab === 'documents' && (
            <Card>
              <Card.Header>
                <h3 className="font-semibold text-secondary-900 dark:text-white">
                  เอกสารและการตั้งค่า
                </h3>
              </Card.Header>
              <Card.Body>
                <div className="space-y-6">
                  {/* Document Prefix Settings */}
                  <div>
                    <h4 className="font-medium text-secondary-900 dark:text-white mb-3">
                      รูปแบบเลขที่เอกสาร
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Input
                        label="ใบเสนอราคา"
                        defaultValue="QT"
                        helperText="ตัวอย่าง: QT-2024-0001"
                      />
                      <Input
                        label="ใบสั่งขาย"
                        defaultValue="SO"
                        helperText="ตัวอย่าง: SO-2024-0001"
                      />
                      <Input
                        label="ใบแจ้งหนี้"
                        defaultValue="INV"
                        helperText="ตัวอย่าง: INV-2024-0001"
                      />
                      <Input
                        label="ใบสั่งซื้อ"
                        defaultValue="PO"
                        helperText="ตัวอย่าง: PO-2024-0001"
                      />
                      <Input
                        label="ใบสั่งผลิต"
                        defaultValue="MO"
                        helperText="ตัวอย่าง: MO-2024-0001"
                      />
                      <Input
                        label="BOM"
                        defaultValue="BOM"
                        helperText="ตัวอย่าง: BOM-2024-0001"
                      />
                    </div>
                  </div>

                  {/* Default Settings */}
                  <div className="pt-6 border-t border-secondary-200 dark:border-secondary-700">
                    <h4 className="font-medium text-secondary-900 dark:text-white mb-3">
                      ค่าเริ่มต้น
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Select
                        label="สกุลเงินหลัก"
                        options={[
                          { value: 'THB', label: 'บาท (THB)' },
                          { value: 'USD', label: 'US Dollar (USD)' },
                          { value: 'EUR', label: 'Euro (EUR)' },
                        ]}
                        defaultValue="THB"
                      />
                      <Input
                        label="อัตราภาษีมูลค่าเพิ่ม (%)"
                        type="number"
                        defaultValue="7"
                      />
                      <Select
                        label="รูปแบบวันที่"
                        options={[
                          { value: 'DD/MM/YYYY', label: 'DD/MM/YYYY' },
                          { value: 'MM/DD/YYYY', label: 'MM/DD/YYYY' },
                          { value: 'YYYY-MM-DD', label: 'YYYY-MM-DD' },
                        ]}
                        defaultValue="DD/MM/YYYY"
                      />
                      <Select
                        label="เขตเวลา"
                        options={[
                          { value: 'Asia/Bangkok', label: 'Asia/Bangkok (UTC+7)' },
                          { value: 'Asia/Singapore', label: 'Asia/Singapore (UTC+8)' },
                        ]}
                        defaultValue="Asia/Bangkok"
                      />
                    </div>
                  </div>
                </div>
              </Card.Body>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Company Logo */}
          <Card>
            <Card.Header>
              <h3 className="font-semibold text-secondary-900 dark:text-white">
                โลโก้บริษัท
              </h3>
            </Card.Header>
            <Card.Body>
              <div className="text-center">
                <div className="w-32 h-32 mx-auto bg-secondary-100 dark:bg-secondary-700 rounded-lg flex items-center justify-center mb-4">
                  {companyData.logo ? (
                    <img src={companyData.logo} alt="Company Logo" className="w-full h-full object-contain rounded-lg" />
                  ) : (
                    <Camera className="w-12 h-12 text-secondary-400" />
                  )}
                </div>
                <Button variant="outline" size="sm" leftIcon={<Upload className="w-4 h-4" />}>
                  อัพโหลดโลโก้
                </Button>
                <p className="text-xs text-secondary-500 mt-2">
                  แนะนำขนาด 200x200 พิกเซล
                  <br />
                  รองรับ PNG, JPG ขนาดไม่เกิน 2MB
                </p>
              </div>
            </Card.Body>
          </Card>

          {/* Quick Info */}
          <Card>
            <Card.Header>
              <h3 className="font-semibold text-secondary-900 dark:text-white">
                ข้อมูลสรุป
              </h3>
            </Card.Header>
            <Card.Body>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-secondary-600 dark:text-secondary-400">แพ็คเกจ</span>
                  <span className="font-medium text-secondary-900 dark:text-white">Standard</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-secondary-600 dark:text-secondary-400">ผู้ใช้งาน</span>
                  <span className="font-medium text-secondary-900 dark:text-white">12 / 20 คน</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-secondary-600 dark:text-secondary-400">สร้างเมื่อ</span>
                  <span className="font-medium text-secondary-900 dark:text-white">1 ม.ค. 2567</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-secondary-600 dark:text-secondary-400">หมดอายุ</span>
                  <span className="font-medium text-secondary-900 dark:text-white">1 ก.พ. 2567</span>
                </div>
              </div>
            </Card.Body>
          </Card>

          {/* Danger Zone */}
          <Card className="border-danger-200 dark:border-danger-800">
            <Card.Header>
              <h3 className="font-semibold text-danger-600 dark:text-danger-400">
                ส่วนอันตราย
              </h3>
            </Card.Header>
            <Card.Body>
              <p className="text-sm text-secondary-600 dark:text-secondary-400 mb-4">
                การดำเนินการเหล่านี้ไม่สามารถย้อนกลับได้
              </p>
              <div className="space-y-2">
                <Button variant="outline" size="sm" className="w-full text-danger-600 border-danger-300 hover:bg-danger-50">
                  ส่งออกข้อมูลทั้งหมด
                </Button>
                <Button variant="danger" size="sm" className="w-full">
                  ปิดบัญชีบริษัท
                </Button>
              </div>
            </Card.Body>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default CompanySettingsPage;
