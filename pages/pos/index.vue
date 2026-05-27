<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';

// --- Branding & Customization States (Configurable by Owner) ---
const siteName = ref('شركة المهندس اويل');
const siteSubtitle = ref('لتغيير زيوت وفلاتر السيارات العالمية 🛠️');
const siteLogo = ref('🛢️');
const siteAddress = ref('العراق - بغداد');
const sitePrimaryColor = ref('#facc15'); // Custom primary
const siteSecondaryColor = ref('#000000'); // Custom secondary

// --- Print Configuration Settings ---
const printShowLogo = ref(true);
const printShowSubtitle = ref(true);
const printShowAddress = ref(true);
const printShowEmployee = ref(true);
const printColorMode = ref<'bw' | 'color'>('bw');
const printFooterMessage = ref('شكراً لثقتكم بنا - شركة المهندس اويل');

// --- Z-Report Printable Options Modal State ---
const isZReportModalOpen = ref(false);
const printZVault = ref(true);
const printZSales = ref(true);
const printZExpenses = ref(true);
const printZProfits = ref(true);
const activePrintTarget = ref<'receipt' | 'zreport'>('receipt');

// Dynamic print data holding the currently printed receipt (active cart or history transaction)
const printReceiptData = ref<any>(null);

// --- Auth & User Management States (Persisted) ---
const isAuthenticated = ref(true);
const currentUserRole = ref<'owner' | 'staff' | null>('owner');
const currentUserPermissions = ref({
  canSeeWholesale: true,
  canLogExpenses: true,
  canPrint: true
});
const passwordInput = ref('');
const authError = ref('');

// Configurable Owner Password
const ownerPassword = ref('admin123');

// Configurable Employee Accounts list
const employeeAccounts = ref<any[]>([
  { 
    username: 'الموظف 1', 
    password: 'staff123', 
    permissions: { canSeeWholesale: false, canLogExpenses: true, canPrint: true } 
  }
]);

// New Employee Form States
const newEmpName = ref('');
const newEmpPass = ref('');
const newEmpPermWholesale = ref(false);
const newEmpPermExpenses = ref(true);
const newEmpPermPrint = ref(true);

// --- Settings & UI State ---
const isDarkMode = ref(false);
const currentLang = ref<'ar' | 'en'>('ar');
const activeTab = ref<'checkout' | 'inventory' | 'vault' | 'settings'>('checkout');
const fontSize = ref<'small' | 'medium' | 'large'>('medium');
const productView = ref<'grid' | 'list' | 'largeGrid'>('grid');
const isViewDropdownOpen = ref(false);

// --- Category Filtering in POS ---
const selectedCategory = ref('All');

// --- Quantity Increments Settings ---
const oilIncrement = ref(0.5); // Liters step
const itemIncrement = ref(1); // Accessories step

// --- POS & Inventory State ---
const searchQuery = ref('');
const cart = ref<any[]>([]);
const isCheckoutLoading = ref(false);

const products = ref<any[]>([]);

// Product CRUD Modal States
const isAddModalOpen = ref(false);
const isEditModalOpen = ref(false);
const editingProduct = ref<any>(null);

const newProduct = ref({
  nameAr: '',
  nameEn: '',
  brand: '',
  category: 'Oil',
  viscosity: '',
  oilType: 'Fully Synthetic',
  compatibility: '',
  costPrice: 0,
  retailPrice: 0,
  wholesalePrice: 0,
  stockQuantity: 0,
  lowStockThreshold: 5
});

// Inline stock editing states
const stockUpdateValues = ref<Record<number, number>>({});

// --- Vault & Daily Session State ---
const isSessionActive = ref(false);
const startingCash = ref(0);
const sessionStartTime = ref('');
const sessionHistory = ref<any[]>([]);

const newExpense = ref({ descriptionAr: '', descriptionEn: '', amount: 0 });
const expenses = ref<any[]>([]);
const sales = ref<any[]>([]); // Will contain transaction-grouped Z-Receipts

// --- Translation Dictionary ---
const t = {
  ar: {
    loginTitle: 'بوابة الدخول | شركة المهندس اويل 🚗',
    loginSub: 'الرجاء إدخال كلمة المرور للبدء بالعمل',
    passwordPlace: 'رمز الدخول الخاص بك...',
    loginBtn: 'دخول سريع 🔑',
    owner: 'المالك (Owner)',
    staff: 'الموظف (Staff)',
    logout: 'خروج 🚪',
    tabCheckout: 'صندوق البيع 🛒',
    tabInventory: 'المخزن والقطع 📦',
    tabVault: 'الخزنة والدخل 💰',
    tabSettings: 'الإعدادات ⚙️',
    searchPlace: 'ابحث عن زيت، لزوجة، أو موديل سيارة...',
    addToCart: 'إضافة للسلة',
    cartTitle: 'قائمة الحساب 📝',
    emptyCart: 'السلة فارغة، أضف بعض القطع!',
    total: 'الحساب الكلي',
    checkoutBtn: 'بيع فقط 🛒',
    processing: 'جاري الحفظ والتحديث...',
    prodName: 'اسم القطعة',
    brand: 'الشركة المصنعة',
    category: 'التصنيف',
    viscosity: 'اللزوجة',
    compatibility: 'متوافق مع',
    costPrice: 'سعر الشراء 💵',
    retailPrice: 'سعر المفرد 🏷️',
    wholesalePrice: 'سعر الجملة 👥',
    stock: 'المخزون المتوفر',
    threshold: 'حد التنبيه',
    status: 'الحالة',
    statusCritical: 'طلب فوري ⚠️',
    statusOk: 'ممتاز ✅',
    addProdBtn: 'إضافة قطعة جديدة +',
    confirmAdd: 'حفظ القطعة بالمخزن',
    vaultTitle: 'صندوق الخزنة وحساب الدخل Z-Report 📊',
    startingCashLabel: 'كاش بداية اليوم',
    revenue: 'إجمالي المبيعات 💸',
    totalExp: 'إجمالي المصاريف 📉',
    currentVault: 'المبلغ الحالي بالخزنة 🏦',
    netProfit: 'صافي الأرباح اليومية ✨',
    addExpenseTitle: 'تسجيل مصروف جديد ✏️',
    expenseDesc: 'بيان المصروف (مثال: ماء، كهرباء)',
    expenseAmount: 'المبلغ المستقطع',
    addExpenseBtn: 'خصم من الخزنة',
    recentSales: 'حركة مبيعات الدخل الحالي 🕒',
    themeLight: 'الوضع النهاري ☀️',
    themeDark: 'الوضع الليلي 🌙',
    langSelect: 'لغة النظام (Language)',
    incorrectPass: 'كلمة المرور غير صحيحة، حاول مجدداً!',
    quantity: 'الكمية',
    oil: 'زيوت',
    filter: 'فلاتر',
    emptyInventory: 'المخزن فارغ حالياً! أضف قطعًا جديدة للبدء.',
    liters: 'لتر',
    pcs: 'قطعة',
    fontSizeLabel: 'حجم الخط (Font Size)',
    sizeSmall: 'صغير',
    sizeMedium: 'متوسط',
    sizeLarge: 'كبير',
    currency: 'د.ع',
    printReceipt: 'طباعة الفاتورة 🖨️',
    incOil: 'خطوة زيادة الزيت (لتر)',
    incItem: 'خطوة زيادة الاكسسوارات (قطعة)',
    customBranding: 'إعدادات الهوية والشعار 🎨 (خاص بالمالك)',
    siteNameLabel: 'اسم المركز / الشركة',
    siteSubLabel: 'الوصف أو الشعار النصي',
    siteLogoLabel: 'أيقونة الشعار (Emoji)',
    siteAddressLabel: 'عنوان الشركة الفرعي',
    colorBgLabel: 'اللون الأساسي',
    colorTxtLabel: 'لون النصوص والحدود',
    printSettings: 'إعدادات طباعة الفاتورة 🖨️',
    showLogo: 'عرض أيقونة اللوجو بالفاتورة',
    showSub: 'عرض العنوان الفرعي بالفاتورة',
    showAddress: 'عرض عنوان الشركة بالفاتورة',
    showEmp: 'عرض اسم الموظف البائع بالفاتورة',
    colorMode: 'نمط ألوان الطباعة',
    colorModeBW: 'أبيض وأسود (موفر حبر)',
    colorModeColor: 'ألوان الهوية',
    footerMsgLabel: 'رسالة أسفل الفاتورة (تذييل)',
    sessionClosed: 'تسجيل الدخل مغلق حالياً. الرجاء افتتاح الدخل لبدء المبيعات.',
    startSessionBtn: 'افتتاح الدخل الجديد 🟢',
    endSessionBtn: 'إغلاق الدخل (نهاية اليوم) 🔴',
    sessionHistoryTitle: 'سجل الدخل والورديات السابقة 📜',
    sessionDate: 'التاريخ / وقت البدء',
    netProfitText: 'صافي الربح المحقق',
    activeSession: 'حساب الدخل نشط',
    confirmCloseSession: 'هل أنت متأكد من إغلاق حساب الدخل الحالي وتصدير تقرير اليوم؟',
    viewStyle: 'نمط العرض',
    viewGrid: 'بطاقات متوسطة 🎴',
    viewLargeGrid: 'بطاقات كبيرة ⬜',
    viewList: 'قائمة سريعة 📋',
    outOfStock: 'عذراً، هذا المنتج غير متوفر بالمخزن! الرجاء شراء أو إضافة كمية جديدة للبيع.',
    printZReport: 'طباعة تقرير الدخل اليومي 🖨️',
    printZModalTitle: 'تخصيص طباعة تقرير الدخل Z-Report',
    printZVaultCheck: 'طباعة حالة الخزنة (الكاش الكلي)',
    printZSalesCheck: 'طباعة كشف المبيعات بالتفصيل',
    printZExpensesCheck: 'طباعة كشف المصاريف بالتفصيل',
    printZProfitsCheck: 'طباعة الأرباح وصافي الدخل (سعر الشراء)',
    confirmPrint: 'بدء الطباعة 🖨️',
    quickAddStock: 'تعديل كمية المخزن 📥',
    addStockSuccess: 'تم تحديث المخزون بنجاح!',
    viscosityLabel: 'حقل اللزوجة (مثال: 5W-30)',
    oilTypeLabel: 'نوع الزيت',
    categoryAll: 'الكل 📁',
    categoryOil: 'زيوت 🛢️',
    categoryOilFilter: 'فلاتر زيت ⚙️',
    categoryAirFilter: 'فلاتر هواء 💨',
    categoryFreshener: 'معطرات 🌸',
    categoryAccessories: 'اكسسوارات 🚘',
    userManagement: 'إدارة حسابات الموظفين والصلاحيات 👥',
    empName: 'اسم الموظف',
    empPass: 'رمز الدخول',
    permWholesale: 'رؤية سعر الجملة والأرباح',
    permExpenses: 'تسجيل المصاريف',
    permPrint: 'صلاحية طباعة الفاتورة',
    addEmpBtn: 'إنشاء حساب موظف +',
    changeOwnerPass: 'تغيير رمز مرور المالك 🔑',
    newOwnerPassLabel: 'رمز المالك الجديد',
    changePassSuccess: 'تم تغيير رمز المرور بنجاح!',
    receiptNo: 'رقم الفاتورة',
    reprintBtn: 'إعادة طباعة 🖨️',
    editProdTitle: 'تعديل بيانات المنتج بالمخزن ✏️',
    saveChanges: 'حفظ التعديلات',
    deleteConfirm: 'هل أنت متأكد من حذف هذا المنتج نهائياً من المخزن؟',
  },
  en: {
    loginTitle: 'Access Portal | Al-Muhandis Oil 🚗',
    loginSub: 'Please enter your password to start working',
    passwordPlace: 'Your access code...',
    loginBtn: 'Quick Login 🔑',
    owner: 'Owner',
    staff: 'Staff',
    logout: 'Log Out 🚪',
    tabCheckout: 'POS Checkout 🛒',
    tabInventory: 'Inventory 📦',
    tabVault: 'Vault & Income 💰',
    tabSettings: 'Settings ⚙️',
    searchPlace: 'Search oil, viscosity, or car model...',
    addToCart: 'Add to Cart',
    cartTitle: 'Receipt 📝',
    emptyCart: 'Cart is empty, add some items!',
    total: 'Grand Total',
    checkoutBtn: 'Sell Only 🛒',
    processing: 'Saving & updating...',
    prodName: 'Product Name',
    brand: 'Brand',
    category: 'Category',
    viscosity: 'Viscosity',
    compatibility: 'Compatibility',
    costPrice: 'Cost Price 💵',
    retailPrice: 'Retail Price 🏷️',
    wholesalePrice: 'Wholesale Price 👥',
    stock: 'Stock Qty',
    threshold: 'Low Alert Limit',
    status: 'Status',
    statusCritical: 'Order Now ⚠️',
    statusOk: 'In Stock ✅',
    addProdBtn: 'Add New Product +',
    confirmAdd: 'Save Product',
    vaultTitle: 'Vault & Daily Income Z-Report 📊',
    startingCashLabel: 'Starting Cash',
    revenue: 'Total Revenue 💸',
    totalExp: 'Total Expenses 📉',
    currentVault: 'Net Vault Cash 🏦',
    netProfit: 'Net Profit ✨',
    addExpenseTitle: 'Log New Expense ✏️',
    expenseDesc: 'Expense description (e.g. water, power)',
    expenseAmount: 'Amount',
    addExpenseBtn: 'Deduct from Vault',
    recentSales: 'Current Income Sales Log 🕒',
    themeLight: 'Light Mode ☀️',
    themeDark: 'Dark Mode 🌙',
    langSelect: 'System Language',
    incorrectPass: 'Incorrect password, please try again!',
    quantity: 'Qty',
    oil: 'Oil',
    filter: 'Filter',
    emptyInventory: 'Inventory is empty! Add new products to start.',
    liters: 'Liters',
    pcs: 'Pcs',
    fontSizeLabel: 'Font Size',
    sizeSmall: 'Small',
    sizeMedium: 'Medium',
    sizeLarge: 'Large',
    currency: 'IQD',
    printReceipt: 'Print Receipt 🖨️',
    incOil: 'Oil Increment Step (Liters)',
    incItem: 'Accessories Increment Step (Pcs)',
    customBranding: 'Branding & Logo Configuration 🎨 (Owner Only)',
    siteNameLabel: 'Company / Center Name',
    siteSubLabel: 'Subtitle or Tagline',
    siteLogoLabel: 'Logo Icon (Emoji)',
    siteAddressLabel: 'Sub-address Location',
    colorBgLabel: 'Primary Theme Color',
    colorTxtLabel: 'Text & Border Color',
    printSettings: 'Receipt Print Settings 🖨️',
    showLogo: 'Show logo emoji in receipt',
    showSub: 'Show subtitle tagline in receipt',
    showAddress: 'Show company address in receipt',
    showEmp: 'Show cashier employee in receipt',
    colorMode: 'Receipt Color Mode',
    colorModeBW: 'Black & White (Ink Saver)',
    colorModeColor: 'Theme Colors',
    footerMsgLabel: 'Receipt Footer Message',
    sessionClosed: 'Income recording is closed. Please open income session to manage sales.',
    startSessionBtn: 'Open Daily Income Session 🟢',
    endSessionBtn: 'Close Income Session (End of Day) 🔴',
    sessionHistoryTitle: 'Past Daily Income Reports 📜',
    sessionDate: 'Date / Opening Time',
    netProfitText: 'Net Profit Generated',
    activeSession: 'Active Income Session',
    confirmCloseSession: 'Are you sure you want to close the current income session and export the Z-Report?',
    viewStyle: 'View Style',
    viewGrid: 'Medium Cards 🎴',
    viewLargeGrid: 'Large Cards ⬜',
    viewList: 'Quick List 📋',
    outOfStock: 'Sorry, this product is out of stock! Please add stock to sell.',
    printZReport: 'Print Daily Income Z-Report 🖨️',
    printZModalTitle: 'Customize Daily Z-Report Print',
    printZVaultCheck: 'Print Vault Cash & Balance',
    printZSalesCheck: 'Print Detailed Sales Log',
    printZExpensesCheck: 'Print Detailed Expenses Log',
    printZProfitsCheck: 'Print Net Profits (Owner Only)',
    confirmPrint: 'Print Report 🖨️',
    quickAddStock: 'Adjust Inventory Qty 📥',
    addStockSuccess: 'Inventory updated successfully!',
    viscosityLabel: 'Viscosity (e.g. 5W-30)',
    oilTypeLabel: 'Oil Type',
    categoryAll: 'All 📁',
    categoryOil: 'Oils 🛢️',
    categoryOilFilter: 'Oil Filters ⚙️',
    categoryAirFilter: 'Air Filters 💨',
    categoryFreshener: 'Fresheners 🌸',
    categoryAccessories: 'Accessories 🚘',
    userManagement: 'Employee Accounts & Permissions 👥',
    empName: 'Cashier Name',
    empPass: 'Password',
    permWholesale: 'See Wholesale Price & Profit',
    permExpenses: 'Log Daily Expenses',
    permPrint: 'Can Print Ticket',
    addEmpBtn: 'Create Account +',
    changeOwnerPass: 'Change Owner Password 🔑',
    newOwnerPassLabel: 'New Owner Code',
    changePassSuccess: 'Password changed successfully!',
    receiptNo: 'Receipt No',
    reprintBtn: 'Reprint 🖨️',
    editProdTitle: 'Edit Product Inventory Details ✏️',
    saveChanges: 'Save Changes',
    deleteConfirm: 'Are you sure you want to delete this product from the inventory permanently?',
  }
};

// --- LocalStorage Persistence Hooks ---
onMounted(() => {
  if (typeof window !== 'undefined') {
    try {
      const savedProducts = localStorage.getItem('pos_products');
      if (savedProducts) {
        const parsed = JSON.parse(savedProducts);
        products.value = Array.isArray(parsed) ? parsed : [];
      } else {
        products.value = [];
      }
    } catch (e) {
      console.error('Failed to parse pos_products:', e);
      products.value = [];
    }
    
    isSessionActive.value = localStorage.getItem('pos_session_active') === 'true';
    startingCash.value = Number(localStorage.getItem('pos_starting_cash') || 0);
    sessionStartTime.value = localStorage.getItem('pos_session_start_time') || '';
    
    try {
      const savedSales = localStorage.getItem('pos_current_sales');
      if (savedSales) {
        const parsed = JSON.parse(savedSales);
        sales.value = Array.isArray(parsed) ? parsed : [];
      } else {
        sales.value = [];
      }
    } catch (e) {
      console.error('Failed to parse pos_current_sales:', e);
      sales.value = [];
    }
    
    try {
      const savedExpenses = localStorage.getItem('pos_current_expenses');
      if (savedExpenses) {
        const parsed = JSON.parse(savedExpenses);
        expenses.value = Array.isArray(parsed) ? parsed : [];
      } else {
        expenses.value = [];
      }
    } catch (e) {
      console.error('Failed to parse pos_current_expenses:', e);
      expenses.value = [];
    }
    
    try {
      const savedHistory = localStorage.getItem('pos_session_history');
      if (savedHistory) {
        const parsed = JSON.parse(savedHistory);
        sessionHistory.value = Array.isArray(parsed) ? parsed : [];
      } else {
        sessionHistory.value = [];
      }
    } catch (e) {
      console.error('Failed to parse pos_session_history:', e);
      sessionHistory.value = [];
    }

    const savedOwnerPass = localStorage.getItem('pos_owner_pass');
    if (savedOwnerPass) ownerPassword.value = savedOwnerPass;

    try {
      const savedEmployees = localStorage.getItem('pos_employee_accounts');
      if (savedEmployees) {
        const parsed = JSON.parse(savedEmployees);
        employeeAccounts.value = Array.isArray(parsed) ? parsed : [];
      } else {
        employeeAccounts.value = [
          { 
            username: 'الموظف 1', 
            password: 'staff123', 
            permissions: { canSeeWholesale: false, canLogExpenses: true, canPrint: true } 
          }
        ];
      }
    } catch (e) {
      console.error('Failed to parse pos_employee_accounts:', e);
      employeeAccounts.value = [
        { 
          username: 'الموظف 1', 
          password: 'staff123', 
          permissions: { canSeeWholesale: false, canLogExpenses: true, canPrint: true } 
        }
      ];
    }
  }
});

const saveProducts = () => {
  localStorage.setItem('pos_products', JSON.stringify(products.value));
};

const saveSessionData = () => {
  localStorage.setItem('pos_session_active', String(isSessionActive.value));
  localStorage.setItem('pos_starting_cash', String(startingCash.value));
  localStorage.setItem('pos_session_start_time', sessionStartTime.value);
  localStorage.setItem('pos_current_sales', JSON.stringify(sales.value));
  localStorage.setItem('pos_current_expenses', JSON.stringify(expenses.value));
};

const saveHistoryData = () => {
  localStorage.setItem('pos_session_history', JSON.stringify(sessionHistory.value));
};

const saveAccountsData = () => {
  localStorage.setItem('pos_employee_accounts', JSON.stringify(employeeAccounts.value));
};

// --- Inventory CRUD Operations (Owner Restricted) ---
const editProduct = (product: any) => {
  if (currentUserRole.value !== 'owner') {
    alert('عذراً، هذه الصلاحية للمالك فقط!');
    return;
  }
  editingProduct.value = { ...product };
  isEditModalOpen.value = true;
};

const saveProductEdits = () => {
  if (currentUserRole.value !== 'owner') return;
  const index = products.value.findIndex(p => p.id === editingProduct.value.id);
  if (index !== -1) {
    products.value[index] = { ...editingProduct.value };
    saveProducts();
    isEditModalOpen.value = false;
    editingProduct.value = null;
  }
};

const deleteProduct = (productId: number) => {
  if (currentUserRole.value !== 'owner') {
    alert('عذراً، هذه الصلاحية للمالك فقط!');
    return;
  }
  if (!confirm(activeLang.value.deleteConfirm)) return;
  products.value = products.value.filter(p => p.id !== productId);
  saveProducts();
};

// Adjust stock quantity: supports direction (1 for add, -1 for decrease)
const adjustInventoryStock = (product: any, direction: number) => {
  if (currentUserRole.value !== 'owner') {
    alert('عذراً، هذه الصلاحية للمالك فقط!');
    return;
  }
  const value = stockUpdateValues.value[product.id];
  if (!value || value <= 0) return;
  
  if (direction < 0 && product.stockQuantity - value < 0) {
    product.stockQuantity = 0;
  } else {
    product.stockQuantity += (direction * value);
  }
  
  stockUpdateValues.value[product.id] = 0; // Clear input
  saveProducts();
  alert(activeLang.value.addStockSuccess);
};

// --- Staff & Password Management ---
const editingEmployeeIdx = ref<number | null>(null);

const createEmployee = () => {
  if (!newEmpName.value || !newEmpPass.value) return;
  employeeAccounts.value.push({
    username: newEmpName.value,
    password: newEmpPass.value,
    permissions: {
      canSeeWholesale: newEmpPermWholesale.value,
      canLogExpenses: newEmpPermExpenses.value,
      canPrint: newEmpPermPrint.value
    }
  });
  saveAccountsData();
  newEmpName.value = '';
  newEmpPass.value = '';
  newEmpPermWholesale.value = false;
  newEmpPermExpenses.value = true;
  newEmpPermPrint.value = true;
};

const startEditEmployee = (idx: number) => {
  editingEmployeeIdx.value = idx;
  const emp = employeeAccounts.value[idx];
  newEmpName.value = emp.username;
  newEmpPass.value = emp.password;
  newEmpPermWholesale.value = emp.permissions.canSeeWholesale;
  newEmpPermExpenses.value = emp.permissions.canSeeLogExpenses || emp.permissions.canLogExpenses;
  newEmpPermPrint.value = emp.permissions.canPrint;
};

const saveEmployeeEdits = () => {
  if (editingEmployeeIdx.value === null) return;
  const idx = editingEmployeeIdx.value;
  employeeAccounts.value[idx] = {
    username: newEmpName.value,
    password: newEmpPass.value,
    permissions: {
      canSeeWholesale: newEmpPermWholesale.value,
      canLogExpenses: newEmpPermExpenses.value,
      canPrint: newEmpPermPrint.value
    }
  };
  saveAccountsData();
  cancelEmployeeEdit();
};

const cancelEmployeeEdit = () => {
  editingEmployeeIdx.value = null;
  newEmpName.value = '';
  newEmpPass.value = '';
  newEmpPermWholesale.value = false;
  newEmpPermExpenses.value = true;
  newEmpPermPrint.value = true;
};

const deleteEmployee = (idx: number) => {
  if (!confirm(currentLang.value === 'ar' ? 'هل أنت متأكد من حذف هذا الموظف؟' : 'Are you sure you want to delete this employee?')) return;
  employeeAccounts.value.splice(idx, 1);
  saveAccountsData();
  if (editingEmployeeIdx.value === idx) {
    cancelEmployeeEdit();
  }
};

const updateOwnerPassword = () => {
  if (!ownerPassword.value) return;
  localStorage.setItem('pos_owner_pass', ownerPassword.value);
  alert(activeLang.value.changePassSuccess);
};

// --- Session Manager ---
const startSession = () => {
  isSessionActive.value = true;
  sessionStartTime.value = new Date().toLocaleString();
  sales.value = [];
  expenses.value = [];
  saveSessionData();
};

const endSession = () => {
  if (!confirm(activeLang.value.confirmCloseSession)) return;
  
  sessionHistory.value.push({
    id: Date.now(),
    date: sessionStartTime.value,
    endDate: new Date().toLocaleString(),
    startingCash: startingCash.value,
    revenue: totalRevenue.value,
    expenses: totalExpenses.value,
    netVault: netVaultCash.value,
    netProfit: netProfit.value
  });
  
  saveHistoryData();
  
  isSessionActive.value = false;
  startingCash.value = 0;
  sessionStartTime.value = '';
  sales.value = [];
  expenses.value = [];
  saveSessionData();
};

// --- Computed Helper for Font Sizes ---
const fontSizeClass = computed(() => {
  if (fontSize.value === 'small') return 'text-sm';
  if (fontSize.value === 'large') return 'text-lg';
  return 'text-base';
});

// --- Computed Translations Helper ---
const activeLang = computed(() => t[currentLang.value]);

// --- Dynamic Theme Styles ---
const dynamicStyle = computed(() => {
  if (isDarkMode.value) {
    return {
      backgroundColor: '#000000',
      color: sitePrimaryColor.value,
      borderColor: sitePrimaryColor.value,
      cardBackground: '#121212',
      cardText: '#ffffff',
      headerBackground: '#000000', 
      headerText: sitePrimaryColor.value,
      buttonBackground: sitePrimaryColor.value,
      buttonText: '#000000',
      borderClass: 'border-[#facc15]'
    };
  } else {
    return {
      backgroundColor: sitePrimaryColor.value,
      color: siteSecondaryColor.value,
      borderColor: siteSecondaryColor.value,
      cardBackground: '#ffffff',
      cardText: '#000000',
      headerBackground: sitePrimaryColor.value, 
      headerText: '#000000',
      buttonBackground: siteSecondaryColor.value,
      buttonText: sitePrimaryColor.value,
      borderClass: 'border-black'
    };
  }
});

// --- Authentication Logic ---
const normalizeArabicNumbers = (str: string): string => {
  if (!str) return '';
  const arabicDigits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return str.replace(/[٠-٩]/g, (w) => arabicDigits.indexOf(w).toString());
};

const login = () => {
  console.log('=== Authentication Attempt (Bypassed Owner Password Check) ===');
  console.log('Password entered:', passwordInput.value);
  console.log('Owner password expected:', ownerPassword.value);
  console.log('Employee accounts configured:', JSON.stringify(employeeAccounts.value));

  const enteredPass = normalizeArabicNumbers(String(passwordInput.value || '').trim());

  // Check if entered password matches an employee account first
  const matchingEmployee = employeeAccounts.value.find(emp => {
    const empPass = normalizeArabicNumbers(String(emp.password || '').trim());
    return enteredPass !== '' && empPass === enteredPass;
  });

  if (matchingEmployee) {
    console.log('Login Success: Logged in as Employee:', matchingEmployee.username);
    isAuthenticated.value = true;
    currentUserRole.value = 'staff';
    currentUserPermissions.value = matchingEmployee.permissions;
    authError.value = '';
    passwordInput.value = '';
    return;
  }

  // Otherwise, default to logging in as Owner (Bypass check)
  console.log('Login Success: Logged in as Owner (Bypassed).');
  isAuthenticated.value = true;
  currentUserRole.value = 'owner';
  currentUserPermissions.value = {
    canSeeWholesale: true,
    canLogExpenses: true,
    canPrint: true
  };
  authError.value = '';
  passwordInput.value = '';
};

const logout = () => {
  isAuthenticated.value = false;
  currentUserRole.value = null;
};

// --- Cart Actions ---
const addToCart = (product: any) => {
  if (!isSessionActive.value) {
    alert(activeLang.value.sessionClosed);
    activeTab.value = 'vault';
    return;
  }

  // Stock Blocking
  if (product.stockQuantity <= 0) {
    alert(activeLang.value.outOfStock);
    return;
  }

  const existing = cart.value.find(item => item.id === product.id);
  const incrementStep = product.category === 'Oil' ? oilIncrement.value : itemIncrement.value;

  if (existing) {
    if (existing.quantity + incrementStep > product.stockQuantity) {
      alert(activeLang.value.outOfStock);
      return;
    }
    existing.quantity += incrementStep;
  } else {
    cart.value.push({ ...product, quantity: incrementStep });
  }
};

const adjustQuantity = (item: any, direction: number) => {
  const step = item.category === 'Oil' ? oilIncrement.value : itemIncrement.value;
  const originalProduct = products.value.find(p => p.id === item.id);
  
  if (direction > 0 && originalProduct && item.quantity + step > originalProduct.stockQuantity) {
    alert(activeLang.value.outOfStock);
    return;
  }
  item.quantity = Math.max(step, item.quantity + (direction * step));
};

const validateCartQuantity = (item: any) => {
  const originalProduct = products.value.find(p => p.id === item.id);
  if (originalProduct) {
    if (item.quantity > originalProduct.stockQuantity) {
      alert(activeLang.value.outOfStock);
      item.quantity = originalProduct.stockQuantity;
    }
    if (item.quantity <= 0) {
      item.quantity = item.category === 'Oil' ? oilIncrement.value : itemIncrement.value;
    }
  }
};

const removeFromCart = (index: number) => {
  cart.value.splice(index, 1);
};

const cartTotal = computed(() => {
  return cart.value.reduce((acc, item) => acc + (item.retailPrice * item.quantity), 0);
});

// --- Checkout Trigger (NO AUTO PRINTING) ---
const handleCheckout = async () => {
  if (cart.value.length === 0) return;
  isCheckoutLoading.value = true;
  
  try {
    const response = await $fetch<any>('/api/pos/checkout', {
      method: 'POST',
      body: {
        items: cart.value,
        totalAmount: cartTotal.value,
        pricingTier: currentUserRole.value === 'owner' ? 'Wholesale' : 'Retail'
      }
    });

    if (response.success) {
      // Group checkout items as a single Transaction in sales log
      sales.value.push({
        id: Date.now(),
        total: cartTotal.value,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        employee: currentUserRole.value === 'owner' ? activeLang.value.owner : activeLang.value.staff,
        items: cart.value.map(i => ({ ...i }))
      });
      
      // Deduct stock quantities locally
      cart.value.forEach(item => {
        const originalProduct = products.value.find(p => p.id === item.id);
        if (originalProduct) {
          originalProduct.stockQuantity = Math.max(0, originalProduct.stockQuantity - item.quantity);
        }
      });

      saveSessionData();
      saveProducts();
      
      alert(currentLang.value === 'ar' ? 'تم حفظ عملية البيع بنجاح!' : 'Sale processed successfully!');
      cart.value = [];
    }
  } catch (error) {
    console.error('POS Checkout error:', error);
    alert(currentLang.value === 'ar' ? 'خطأ في معالجة البيع' : 'Error processing checkout');
  } finally {
    isCheckoutLoading.value = false;
  }
};

// --- Reprint Handler from Vault Log ---
const reprintSale = (sale: any) => {
  printReceiptData.value = {
    items: sale.items,
    total: sale.total,
    employee: sale.employee
  };
  activePrintTarget.value = 'receipt';
  setTimeout(() => {
    window.print();
  }, 100);
};

// --- Custom Print Trigger from Checkout ---
const printCheckoutReceipt = () => {
  if (cart.value.length === 0) return;
  printReceiptData.value = {
    items: cart.value,
    total: cartTotal.value,
    employee: currentUserRole.value === 'owner' ? activeLang.value.owner : activeLang.value.staff
  };
  activePrintTarget.value = 'receipt';
  setTimeout(() => {
    window.print();
  }, 100);
};

const printReceipt = () => {
  if (cart.value.length === 0) return;
  printCheckoutReceipt();
};

// --- Search Filter ---
const filteredProducts = computed(() => {
  let list = Array.isArray(products.value) ? products.value : [];
  
  if (selectedCategory.value !== 'All') {
    list = list.filter(p => p.category === selectedCategory.value);
  }

  if (!searchQuery.value) return list;
  const q = searchQuery.value.toLowerCase();
  
  return list.filter(p => 
    p.nameAr.toLowerCase().includes(q) || 
    p.nameEn.toLowerCase().includes(q) || 
    p.viscosity?.toLowerCase().includes(q) || 
    p.compatibility?.toLowerCase().includes(q)
  );
});

// --- Vault Computed Sessions Properties ---
const totalRevenue = computed(() => {
  const list = Array.isArray(sales.value) ? sales.value : [];
  return list.reduce((acc, sale) => acc + (sale.total || 0), 0);
});

const totalExpenses = computed(() => {
  const list = Array.isArray(expenses.value) ? expenses.value : [];
  return list.reduce((acc, exp) => acc + (exp.amount || 0), 0);
});

const netVaultCash = computed(() => {
  return startingCash.value + totalRevenue.value - totalExpenses.value;
});

const netProfit = computed(() => {
  const list = Array.isArray(sales.value) ? sales.value : [];
  const profitFromSales = list.reduce((acc, sale) => {
    const saleProfit = (sale.items || []).reduce((itemAcc: number, item: any) => {
      const cost = item.costPrice || 0;
      return itemAcc + ((item.retailPrice - cost) * item.quantity);
    }, 0);
    return acc + saleProfit;
  }, 0);
  return profitFromSales - totalExpenses.value;
});

// --- Reversed Sales List Computed ---
const reversedSales = computed(() => {
  return Array.isArray(sales.value) ? [...sales.value].reverse() : [];
});

// --- Backup & Restore Logic (Owner Restricted) ---
const exportBackup = () => {
  if (currentUserRole.value !== 'owner') return;
  const backupData = {
    products: products.value,
    sales: sales.value,
    expenses: expenses.value,
    sessionHistory: sessionHistory.value,
    ownerPassword: ownerPassword.value,
    employeeAccounts: employeeAccounts.value,
    isSessionActive: isSessionActive.value,
    startingCash: startingCash.value,
    sessionStartTime: sessionStartTime.value,
    siteName: siteName.value,
    siteSubtitle: siteSubtitle.value,
    siteLogo: siteLogo.value,
    siteAddress: siteAddress.value,
    sitePrimaryColor: sitePrimaryColor.value,
    siteSecondaryColor: siteSecondaryColor.value,
    exportDate: new Date().toISOString()
  };

  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(backupData, null, 2));
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute("href", dataStr);
  downloadAnchor.setAttribute("download", `AlMuhandisOil_Backup_${new Date().toISOString().slice(0, 10)}.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
};

const importBackup = (event: Event) => {
  if (currentUserRole.value !== 'owner') return;
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const parsed = JSON.parse(e.target?.result as string);
      if (!parsed) throw new Error("Invalid file content");

      if (confirm(currentLang.value === 'ar' ? 'هل أنت متأكد من استعادة هذه النسخة الاحتياطية؟ سيؤدي ذلك إلى استبدال كافة البيانات الحالية بالكامل!' : 'Are you sure you want to restore this backup? This will replace all current data completely!')) {
        if (Array.isArray(parsed.products)) products.value = parsed.products;
        if (Array.isArray(parsed.sales)) sales.value = parsed.sales;
        if (Array.isArray(parsed.expenses)) expenses.value = parsed.expenses;
        if (Array.isArray(parsed.sessionHistory)) sessionHistory.value = parsed.sessionHistory;
        if (Array.isArray(parsed.employeeAccounts)) employeeAccounts.value = parsed.employeeAccounts;

        if (parsed.ownerPassword) ownerPassword.value = String(parsed.ownerPassword);
        if (typeof parsed.isSessionActive === 'boolean') isSessionActive.value = parsed.isSessionActive;
        if (typeof parsed.startingCash === 'number') startingCash.value = parsed.startingCash;
        if (parsed.sessionStartTime) sessionStartTime.value = String(parsed.sessionStartTime);

        if (parsed.siteName) siteName.value = String(parsed.siteName);
        if (parsed.siteSubtitle) siteSubtitle.value = String(parsed.siteSubtitle);
        if (parsed.siteLogo) siteLogo.value = String(parsed.siteLogo);
        if (parsed.siteAddress) siteAddress.value = String(parsed.siteAddress);
        if (parsed.sitePrimaryColor) sitePrimaryColor.value = String(parsed.sitePrimaryColor);
        if (parsed.siteSecondaryColor) siteSecondaryColor.value = String(parsed.siteSecondaryColor);

        saveProducts();
        saveSessionData();
        saveHistoryData();
        saveAccountsData();
        
        localStorage.setItem('pos_owner_pass', ownerPassword.value);
        
        alert(currentLang.value === 'ar' ? 'تم استيراد النسخة الاحتياطية بنجاح!' : 'Backup restored successfully!');
        window.location.reload();
      }
    } catch (err) {
      console.error(err);
      alert(currentLang.value === 'ar' ? 'فشل استيراد النسخة الاحتياطية. الملف غير صالح!' : 'Failed to import backup. The file is invalid!');
    }
  };
  reader.readAsText(file);
};

// --- Inventory & Expense Submissions ---
const addProduct = () => {
  if (currentUserRole.value !== 'owner') {
    alert('عذراً، هذه الصلاحية للمالك فقط!');
    return;
  }
  const id = Date.now();
  products.value.push({
    id,
    ...newProduct.value
  });
  saveProducts();
  
  // Reset form fields
  newProduct.value = {
    nameAr: '',
    nameEn: '',
    brand: '',
    category: 'Oil',
    viscosity: '',
    oilType: 'Fully Synthetic',
    compatibility: '',
    costPrice: 0,
    retailPrice: 0,
    wholesalePrice: 0,
    stockQuantity: 0,
    lowStockThreshold: 5
  };
  isAddModalOpen.value = false;
};

const addExpense = () => {
  if (!isSessionActive.value) {
    alert('يجب افتتاح الدخل أولاً لتسجيل مصاريف!');
    return;
  }
  if (!currentUserPermissions.value.canLogExpenses) {
    alert('عذراً، لا تمتلك صلاحية تسجيل مصاريف!');
    return;
  }
  if (!newExpense.value.descriptionAr || newExpense.value.amount <= 0) {
    alert('الرجاء إدخال تفاصيل صحيحة للمصروف!');
    return;
  }
  expenses.value.push({
    id: Date.now(),
    descriptionAr: newExpense.value.descriptionAr,
    descriptionEn: newExpense.value.descriptionAr,
    amount: newExpense.value.amount
  });
  saveSessionData();
  
  // Reset form fields
  newExpense.value = {
    descriptionAr: '',
    descriptionEn: '',
    amount: 0
  };
};

const triggerZReportPrint = () => {
  activePrintTarget.value = 'zreport';
  isZReportModalOpen.value = false;
  setTimeout(() => {
    window.print();
  }, 100);
};
</script>

<template>
  <div 
    class="min-h-screen font-cairo transition-colors duration-300 pb-10"
    :style="{ backgroundColor: dynamicStyle.backgroundColor, color: dynamicStyle.color }"
    :class="[
      currentLang === 'ar' ? 'rtl' : 'ltr',
      fontSizeClass
    ]"
    :dir="currentLang === 'ar' ? 'rtl' : 'ltr'"
  >
    
    <!-- LOGIN OVERLAY -->
    <div 
      v-if="!isAuthenticated" 
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/95 backdrop-blur-md no-print"
    >
      <div 
        class="w-full max-w-md bg-[#facc15] border-8 border-black p-8 rounded-3xl shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] text-black text-center space-y-6 animate-fade-in"
      >
        <div class="space-y-2">
          <span class="text-7xl block">🛢️</span>
          <h1 class="text-2xl md:text-3xl font-black uppercase text-black tracking-tight leading-none animate-bounce">
            {{ siteName }}
          </h1>
          <p class="text-sm font-black text-black/85">{{ activeLang.loginSub }}</p>
        </div>

        <form @submit.prevent="login" class="space-y-4">
          <input 
            v-model="passwordInput"
            type="password" 
            :placeholder="activeLang.passwordPlace"
            class="w-full border-4 border-black p-4 text-center text-xl font-black rounded-xl focus:outline-none bg-white text-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] placeholder-gray-500"
          />
          <p class="text-xs font-black text-black/75 bg-white/60 p-3 border-2 border-black rounded-xl text-center leading-relaxed">
            🔓 تم إلغاء تفعيل رمز المالك مؤقتاً لتفادي الإغلاق. اضغط دخول سريع مباشرة للدخول كمالك.
          </p>
          <div v-if="authError" class="text-red-700 font-black bg-red-100 border-4 border-black p-3 rounded-xl text-sm">
            {{ authError }}
          </div>
          <button 
            type="submit" 
            class="w-full bg-black hover:bg-gray-900 text-[#facc15] font-black py-4 border-4 border-black rounded-xl shadow-[4px_4px_0px_0px_rgba(0,0,0,0.5)] active:transform active:translate-y-1 active:shadow-none transition-all text-xl"
          >
            {{ activeLang.loginBtn }}
          </button>
        </form>
      </div>
    </div>

    <!-- MAIN APP STRUCTURE -->
    <template v-else>
      <!-- HEADER -->
      <header 
        class="relative border-b-8 p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,0.2)] no-print animate-fade-in"
        :style="{ backgroundColor: dynamicStyle.headerBackground, borderColor: dynamicStyle.borderColor }"
      >
        <div class="container mx-auto flex flex-col md:flex-row items-center justify-between gap-6 relative">
          
          <!-- Left actions (Logout and Role) -->
          <div class="flex items-center gap-3 md:absolute md:left-0 md:top-1/2 md:-translate-y-1/2 z-10">
            <button 
              @click="logout"
              class="bg-red-500 hover:bg-red-600 text-white font-black px-6 py-2 border-4 border-black rounded-xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] text-sm active:translate-y-1 active:shadow-none transition-all"
            >
              {{ activeLang.logout }}
            </button>
            <span 
              class="px-5 py-2 border-4 rounded-xl text-sm font-black shadow-[4px_4px_0px_0px_rgba(0,0,0,0.3)]"
              :style="{ backgroundColor: dynamicStyle.buttonBackground, color: dynamicStyle.buttonText, borderColor: dynamicStyle.borderColor }"
            >
              {{ currentUserRole === 'owner' ? activeLang.owner : activeLang.staff }}
            </span>
          </div>

          <!-- Middle Branding -->
          <div class="flex flex-col items-center gap-2 text-center w-full">
            <span 
              class="text-5xl p-2 border-4 rounded-2xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
              :style="{ backgroundColor: dynamicStyle.buttonBackground, color: dynamicStyle.buttonText, borderColor: dynamicStyle.borderColor }"
            >
              {{ siteLogo }}
            </span>
            <h1 
              class="text-3xl md:text-4xl font-black tracking-tight"
              :style="{ color: dynamicStyle.headerText }"
            >
              {{ siteName }}
            </h1>
            <p 
              class="text-sm font-black mt-1"
              :style="{ color: isDarkMode ? '#ffffff' : '#000000' }"
            >
              {{ siteSubtitle }}
            </p>
          </div>
        </div>
      </header>

      <!-- NAVIGATION TABS -->
      <nav class="container mx-auto px-4 mt-8 flex justify-center no-print">
        <div 
          class="flex gap-3 border-b-8 overflow-x-auto pb-1"
          :style="{ borderColor: dynamicStyle.borderColor }"
        >
          <button 
            v-for="tab in (['checkout', 'inventory', 'vault', 'settings'] as const)"
            :key="tab"
            @click="activeTab = tab"
            class="px-6 py-4 font-black text-md border-4 border-b-0 rounded-t-2xl transition-all whitespace-nowrap shadow-[3px_0px_0px_0px_rgba(0,0,0,1)]"
            :style="{ 
              borderColor: dynamicStyle.borderColor,
              backgroundColor: activeTab === tab ? dynamicStyle.buttonBackground : (isDarkMode ? '#222' : '#fff'),
              color: activeTab === tab ? dynamicStyle.buttonText : (isDarkMode ? '#facc15' : '#000')
            }"
            :class="activeTab === tab ? 'translate-y-1 shadow-none border-b-0' : ''"
          >
            <span v-if="tab === 'checkout'">{{ activeLang.tabCheckout }}</span>
            <span v-if="tab === 'inventory'">{{ activeLang.tabInventory }}</span>
            <span v-if="tab === 'vault'">{{ activeLang.tabVault }}</span>
            <span v-if="tab === 'settings'">{{ activeLang.tabSettings }}</span>
          </button>
        </div>
      </nav>

      <!-- MAIN CONTENT -->
      <main class="container mx-auto p-4 mt-4 max-w-7xl no-print">
        
        <!-- TABS VIEWS CONTAINER -->
        <div class="space-y-6">

          <!-- 1. CHECKOUT VIEW -->
          <section v-if="activeTab === 'checkout'" class="space-y-8 animate-fade-in">
            <div class="flex flex-col lg:flex-row gap-8">
              <!-- Left: Products List -->
              <div class="flex-1 space-y-4">
                <!-- Warning if Session is Closed -->
                <div v-if="!isSessionActive" class="border-4 border-black p-4 rounded-xl bg-red-100 text-red-800 font-black text-center shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                  ⚠️ {{ activeLang.sessionClosed }}
                </div>

                <!-- Search Bar & View dropdown -->
                <div class="flex flex-col md:flex-row gap-4 items-center justify-between">
                  <input 
                    v-model="searchQuery"
                    type="text" 
                    :placeholder="activeLang.searchPlace" 
                    class="w-full md:flex-1 border-4 rounded-xl p-4 text-lg focus:outline-none shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] font-black text-black bg-white border-black"
                  />
                  
                  <!-- View Mode Dropdown Button -->
                  <div class="relative">
                    <button 
                      @click="isViewDropdownOpen = !isViewDropdownOpen"
                      class="bg-white text-black font-black border-4 border-black rounded-xl px-5 py-4 hover:bg-gray-50 active:translate-y-0.5 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] text-xs transition"
                    >
                      ⚙️ {{ activeLang.viewStyle }}
                    </button>
                    <div 
                      v-if="isViewDropdownOpen" 
                      class="absolute left-0 mt-2 bg-white text-black border-4 border-black rounded-xl p-3 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] z-20 flex flex-col gap-2 w-48 font-bold text-xs"
                    >
                      <button @click="productView = 'grid'; isViewDropdownOpen = false" class="text-right p-2 hover:bg-yellow-200 rounded">
                        {{ activeLang.viewGrid }}
                      </button>
                      <button @click="productView = 'largeGrid'; isViewDropdownOpen = false" class="text-right p-2 hover:bg-yellow-200 rounded">
                        {{ activeLang.viewLargeGrid }}
                      </button>
                      <button @click="productView = 'list'; isViewDropdownOpen = false" class="text-right p-2 hover:bg-yellow-200 rounded">
                        {{ activeLang.viewList }}
                      </button>
                    </div>
                  </div>
                </div>

                <!-- Category Filtering Tab Bar -->
                <div class="flex gap-2 overflow-x-auto pb-2">
                  <button 
                    v-for="cat in ['All', 'Oil', 'Oil Filter', 'Air Filter', 'Freshener', 'Accessories']" 
                    :key="cat"
                    @click="selectedCategory = cat"
                    class="px-4 py-2 border-2 border-black rounded-xl text-xs font-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition active:translate-y-0.5"
                    :class="selectedCategory === cat ? 'bg-black text-[#facc15]' : 'bg-white text-black'"
                  >
                    <span v-if="cat === 'All'">{{ activeLang.categoryAll }}</span>
                    <span v-else-if="cat === 'Oil'">{{ activeLang.categoryOil }}</span>
                    <span v-else-if="cat === 'Oil Filter'">{{ activeLang.categoryOilFilter }}</span>
                    <span v-else-if="cat === 'Air Filter'">{{ activeLang.categoryAirFilter }}</span>
                    <span v-else-if="cat === 'Freshener'">{{ activeLang.categoryFreshener }}</span>
                    <span v-else-if="cat === 'Accessories'">{{ activeLang.categoryAccessories }}</span>
                  </button>
                </div>

                <!-- Products lists depending on productView mode -->
                <div v-if="productView === 'grid'" class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  <div v-if="filteredProducts.length === 0" class="col-span-full border-4 border-dashed rounded-2xl p-12 text-center font-black bg-white text-black border-black">
                    {{ activeLang.emptyInventory }}
                  </div>
                  <div 
                    v-for="product in filteredProducts" 
                    :key="product.id"
                    class="border-4 rounded-2xl p-5 transition-all shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:translate-x-1 hover:translate-y-1 hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] bg-white text-black border-black"
                  >
                    <div class="flex justify-between items-start mb-3">
                      <span class="text-xs font-black border-2 px-3 py-1.5 rounded-lg border-black bg-[#facc15]">
                        {{ product.category === 'Oil' ? activeLang.oil : product.category }}
                      </span>
                      <span class="text-xl font-black text-green-700">
                        {{ product.retailPrice.toLocaleString() }} {{ activeLang.currency }}
                      </span>
                    </div>
                    <h3 class="text-lg font-black mt-2 text-black">{{ currentLang === 'ar' ? product.nameAr : product.nameEn }}</h3>
                    <p class="text-sm font-black opacity-80 text-gray-700">{{ product.viscosity || '-' }}</p>
                    <p class="text-xs font-bold opacity-60 mt-2 text-gray-500">{{ product.compatibility }}</p>
                    <div class="mt-4 flex justify-between items-center border-t-4 pt-3 border-black">
                      <span class="text-xs font-black text-black">
                        {{ activeLang.stock }}: {{ product.stockQuantity }} 
                        {{ product.category === 'Oil' ? activeLang.liters : activeLang.pcs }}
                      </span>
                      <button 
                        @click="addToCart(product)"
                        class="font-black px-4 py-2 border-2 rounded-xl shadow-[2px_2px_0px_0px_rgba(0,0,0,0.5)] border-black bg-[#facc15] text-black active:translate-y-0.5"
                      >
                        {{ activeLang.addToCart }} +
                      </button>
                    </div>
                  </div>
                </div>

                <!-- B. Large Grid Mode -->
                <div v-else-if="productView === 'largeGrid'" class="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div v-if="filteredProducts.length === 0" class="col-span-full border-4 border-dashed rounded-2xl p-12 text-center font-black bg-white text-black border-black">
                    {{ activeLang.emptyInventory }}
                  </div>
                  <div 
                    v-for="product in filteredProducts" 
                    :key="product.id"
                    class="border-4 rounded-3xl p-8 transition-all shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] bg-white text-black border-black flex flex-col justify-between"
                  >
                    <div class="flex justify-between items-start">
                      <span class="text-sm font-black border-2 px-4 py-2 rounded-xl border-black bg-[#facc15] text-black">
                        {{ product.category === 'Oil' ? activeLang.oil : product.category }}
                      </span>
                      <span class="text-2xl font-black text-green-700">{{ product.retailPrice.toLocaleString() }} {{ activeLang.currency }}</span>
                    </div>
                    <div class="my-6">
                      <h3 class="text-2xl font-black text-black">{{ currentLang === 'ar' ? product.nameAr : product.nameEn }}</h3>
                      <p class="text-md font-black opacity-80 text-gray-600 mt-1">{{ product.brand }} | {{ product.viscosity || '-' }}</p>
                      <p class="text-sm font-bold opacity-60 mt-3">{{ product.compatibility }}</p>
                    </div>
                    <div class="flex justify-between items-center border-t-4 pt-4 border-black">
                      <span class="text-sm font-black text-black">
                        {{ activeLang.stock }}: {{ product.stockQuantity }} 
                        {{ product.category === 'Oil' ? activeLang.liters : activeLang.pcs }}
                      </span>
                      <button 
                        @click="addToCart(product)"
                        class="font-black px-6 py-3 border-4 rounded-xl shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] border-black bg-[#facc15] text-black text-sm active:translate-y-0.5"
                      >
                        {{ activeLang.addToCart }} +
                      </button>
                    </div>
                  </div>
                </div>

                <!-- C. List Mode -->
                <div v-else-if="productView === 'list'" class="space-y-3 bg-white border-4 border-black rounded-2xl p-4 text-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
                  <div v-if="filteredProducts.length === 0" class="text-center py-6 font-black opacity-60">
                    {{ activeLang.emptyInventory }}
                  </div>
                  <div v-for="product in filteredProducts" :key="product.id" class="flex items-center justify-between border-2 border-black p-3 rounded-xl hover:bg-gray-50">
                    <div class="flex-1 min-w-0">
                      <h4 class="font-black text-sm text-black truncate">{{ currentLang === 'ar' ? product.nameAr : product.nameEn }}</h4>
                      <span class="text-xs text-gray-500 font-bold">{{ product.viscosity || '-' }} | {{ product.brand }}</span>
                    </div>
                    <div class="w-36 text-center text-xs font-bold text-gray-600">
                      {{ product.stockQuantity }} {{ product.category === 'Oil' ? activeLang.liters : activeLang.pcs }}
                    </div>
                    <div class="w-32 text-center text-sm font-black text-green-700">
                      {{ product.retailPrice.toLocaleString() }} {{ activeLang.currency }}
                    </div>
                    <button 
                      @click="addToCart(product)"
                      class="bg-[#facc15] text-black font-black border-2 border-black rounded-lg px-4 py-2 hover:bg-yellow-500 transition active:translate-y-0.5 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] text-xs"
                    >
                      {{ activeLang.addToCart }} +
                    </button>
                  </div>
                </div>
              </div>

              <!-- Right: Receipts (Checkout is SALE ONLY) -->
              <aside 
                class="w-full lg:w-96 border-4 rounded-2xl p-6 flex flex-col shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] bg-white text-black border-black"
              >
                <h2 class="text-2xl font-black mb-4 pb-3 border-b-4 border-black flex items-center gap-2 text-black">
                  {{ activeLang.cartTitle }}
                </h2>

                <div class="flex-1 overflow-y-auto space-y-3 max-h-[350px] lg:max-h-none mb-6">
                  <div v-if="cart.length === 0" class="text-center py-12 text-black/60 font-black">
                    {{ activeLang.emptyCart }}
                  </div>
                  <div 
                    v-for="(item, index) in cart" 
                    :key="index"
                    class="flex items-center justify-between border-2 border-black p-3 rounded-xl bg-gray-50 text-black"
                  >
                    <div class="space-y-1 flex-1">
                      <h4 class="font-black text-sm text-black">
                        {{ currentLang === 'ar' ? item.nameAr : item.nameEn }}
                      </h4>
                      <div class="flex items-center gap-2">
                        <span class="text-xs font-black opacity-85">
                          {{ item.category === 'Oil' ? activeLang.liters : activeLang.pcs }}
                        </span>
                        <span class="text-sm font-black text-green-700">
                          {{ (item.retailPrice * item.quantity).toLocaleString() }} {{ activeLang.currency }}
                        </span>
                      </div>
                    </div>
                    
                    <!-- Editable Numeric Input Box -->
                    <div class="flex items-center gap-1 mx-2">
                      <input 
                        type="number" 
                        step="0.1" 
                        v-model.number="item.quantity"
                        @change="validateCartQuantity(item)"
                        class="w-16 border-2 border-black p-1 text-center font-black rounded text-black bg-white" 
                      />
                      <div class="flex flex-col gap-0.5">
                        <button @click="adjustQuantity(item, 1)" class="bg-gray-200 border border-black rounded text-[8px] px-1 font-bold">+</button>
                        <button @click="adjustQuantity(item, -1)" class="bg-gray-200 border border-black rounded text-[8px] px-1 font-bold">-</button>
                      </div>
                    </div>

                    <button 
                      @click="removeFromCart(index)"
                      class="bg-red-500 text-white p-2 border-2 border-black rounded-lg hover:bg-red-600 transition"
                    >
                      🗑️
                    </button>
                  </div>
                </div>

                <!-- Grand Total & PRINT/SALE ONLY -->
                <div class="border-t-4 border-black pt-4 space-y-4">
                  <div class="flex justify-between items-center">
                    <span class="text-lg font-black text-black">{{ activeLang.total }}:</span>
                    <span class="text-2xl font-black text-orange-600">
                      {{ cartTotal.toLocaleString() }} {{ activeLang.currency }}
                    </span>
                  </div>
                  <div class="flex gap-2">
                    <button 
                      @click="handleCheckout"
                      :disabled="cart.length === 0 || isCheckoutLoading"
                      class="w-full font-black py-3 px-4 border-4 rounded-xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-y-1 active:shadow-none transition-all text-lg bg-[#facc15] text-black border-black text-center"
                    >
                      {{ isCheckoutLoading ? activeLang.processing : activeLang.checkoutBtn }}
                    </button>
                  </div>
                </div>
              </aside>
            </div>

            <!-- Expose Current Income Sales Activity for Easy Reprint/Print -->
            <div 
              class="border-4 rounded-2xl p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] bg-white text-black border-black mt-8"
            >
              <h3 class="text-xl font-black mb-4 border-b-4 border-black pb-3 text-black flex items-center gap-2">
                <span>🕒 {{ activeLang.recentSales }}</span>
              </h3>
              <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-[300px] overflow-y-auto p-1">
                <div 
                  v-for="sale in reversedSales" 
                  :key="sale.id"
                  class="flex flex-col justify-between border-4 border-black p-4 rounded-xl bg-gray-50 text-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
                >
                  <div>
                    <div class="flex justify-between items-start">
                      <span class="font-black text-sm">
                        {{ activeLang.receiptNo }}: {{ sale.id.toString().slice(-6) }}
                      </span>
                      <span class="text-xs opacity-75 font-bold">{{ sale.time }}</span>
                    </div>
                    <p class="text-xs font-bold mt-2 text-gray-700">
                      {{ (sale.items || []).length }} قطع | البائع: {{ sale.employee }}
                    </p>
                    <ul class="text-xs list-disc list-inside mt-2 text-gray-600 font-bold space-y-0.5">
                      <li v-for="item in (sale.items || []).slice(0, 3)" :key="item.id">
                        {{ currentLang === 'ar' ? item.nameAr : item.nameEn }} (x{{ item.quantity }})
                      </li>
                      <li v-if="(sale.items || []).length > 3" class="text-[10px] text-gray-400">
                        + {{ (sale.items || []).length - 3 }} قطع أخرى
                      </li>
                    </ul>
                  </div>
                  
                  <div class="flex justify-between items-center border-t-2 border-dashed border-black pt-3 mt-3">
                    <span class="font-black text-green-700 text-sm">
                      {{ sale.total.toLocaleString() }} {{ activeLang.currency }}
                    </span>
                    <button 
                      v-if="currentUserPermissions.canPrint"
                      @click="reprintSale(sale)"
                      class="bg-[#facc15] hover:bg-yellow-500 text-black border-2 border-black rounded-lg px-4 py-1.5 text-xs font-black shadow-[2px_2px_0px_rgba(0,0,0,1)] active:translate-y-0.5 transition"
                    >
                      {{ activeLang.reprintBtn }}
                    </button>
                  </div>
                </div>
                <div v-if="sales.length === 0" class="col-span-full text-center py-10 opacity-70 font-black text-gray-500">
                  لم يتم تسجيل مبيعات اليوم
                </div>
              </div>
            </div>
          </section>

          <!-- 2. INVENTORY VIEW (Owner full Product CRUD) -->
          <section v-if="activeTab === 'inventory'" class="space-y-6 animate-fade-in">
            <div 
              class="flex flex-col sm:flex-row justify-between items-center gap-4 border-4 p-4 rounded-xl shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] bg-black text-[#facc15]"
              :style="{ borderColor: dynamicStyle.borderColor }"
            >
              <h2 class="text-xl font-black text-[#facc15]">{{ activeLang.tabInventory }}</h2>
              <button 
                v-if="currentUserRole === 'owner'"
                @click="isAddModalOpen = true"
                class="bg-[#facc15] text-black hover:bg-yellow-500 font-black py-3 px-6 border-4 border-black rounded-xl shadow-[3px_3px_0px_0px_rgba(250,204,21,0.5)] transition active:translate-y-0.5 active:shadow-none"
              >
                {{ activeLang.addProdBtn }}
              </button>
            </div>

            <!-- Table -->
            <div class="border-4 rounded-xl overflow-x-auto shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] bg-white text-black border-black">
              <table class="w-full text-right border-collapse min-w-[850px]">
                <thead>
                  <tr class="bg-gray-100 border-b-4 border-black text-sm font-black text-black">
                    <th class="p-4">{{ activeLang.prodName }}</th>
                    <th class="p-4">{{ activeLang.category }}</th>
                    <th class="p-4">{{ activeLang.viscosity }}</th>
                    <th class="p-4 text-center" v-if="currentUserRole === 'owner'">{{ activeLang.costPrice }}</th>
                    <th class="p-4 text-center">{{ activeLang.retailPrice }}</th>
                    <th class="p-4 text-center" v-if="currentUserRole === 'owner'">{{ activeLang.wholesalePrice }}</th>
                    <th class="p-4 text-center">{{ activeLang.stock }}</th>
                    <th class="p-4 text-center">{{ activeLang.status }}</th>
                    <th class="p-4 text-center" v-if="currentUserRole === 'owner'">{{ activeLang.quickAddStock }}</th>
                    <th class="p-4 text-center" v-if="currentUserRole === 'owner'">التحكم ⚙️</th>
                  </tr>
                </thead>
                <tbody class="divide-y-2 divide-black">
                  <tr v-if="products.length === 0">
                    <td colspan="10" class="p-8 text-center font-black text-gray-500">
                      {{ activeLang.emptyInventory }}
                    </td>
                  </tr>
                  <tr v-for="product in products" :key="product.id" class="hover:bg-gray-50 font-black text-sm text-black">
                    <td class="p-4">
                      <p class="font-black text-black">{{ currentLang === 'ar' ? product.nameAr : product.nameEn }}</p>
                      <span class="text-xs text-black/60">{{ product.brand }}</span>
                    </td>
                    <td class="p-4">{{ product.category }}</td>
                    <td class="p-4">{{ product.viscosity || '-' }}</td>
                    <td class="p-4 text-center font-black text-red-600" v-if="currentUserRole === 'owner'">
                      {{ product.costPrice.toLocaleString() }} {{ activeLang.currency }}
                    </td>
                    <td class="p-4 text-center font-black text-green-700">
                      {{ product.retailPrice.toLocaleString() }} {{ activeLang.currency }}
                    </td>
                    <td class="p-4 text-center font-black text-blue-600" v-if="currentUserRole === 'owner'">
                      {{ product.wholesalePrice.toLocaleString() }} {{ activeLang.currency }}
                    </td>
                    <td class="p-4 text-center font-black" :class="product.stockQuantity <= 0 ? 'text-red-500 line-through' : ''">
                      {{ product.stockQuantity }} {{ product.category === 'Oil' ? activeLang.liters : activeLang.pcs }}
                    </td>
                    <td class="p-4 text-center">
                      <span 
                        v-if="product.stockQuantity <= 0" 
                        class="bg-red-500 text-white border-2 border-black text-xs px-3 py-1 rounded-full font-black animate-pulse"
                      >
                        نفذ بالكامل ❌
                      </span>
                      <span 
                        v-else-if="product.stockQuantity <= product.lowStockThreshold" 
                        class="bg-red-200 text-red-800 border-2 border-black text-xs px-3 py-1 rounded-full font-black"
                      >
                        {{ activeLang.statusCritical }}
                      </span>
                      <span 
                        v-else 
                        class="bg-green-200 text-green-800 border-2 border-black text-xs px-3 py-1 rounded-full font-black"
                      >
                        {{ activeLang.statusOk }}
                      </span>
                    </td>
                    
                    <!-- Quick Increase & Decrease Stock Panel (Owner Only) -->
                    <td class="p-4 text-center" v-if="currentUserRole === 'owner'">
                      <div class="flex items-center gap-1 justify-center">
                        <input 
                          type="number" 
                          placeholder="الكمية" 
                          v-model.number="stockUpdateValues[product.id]" 
                          class="w-16 border border-black p-1 text-xs font-bold rounded"
                        />
                        <button 
                          @click="adjustInventoryStock(product, 1)"
                          class="bg-green-400 text-black border border-black rounded px-2 py-1 text-xs font-black shadow-[1px_1px_0px_rgba(0,0,0,1)] active:translate-y-0.5"
                        >
                          +
                        </button>
                        <button 
                          @click="adjustInventoryStock(product, -1)"
                          class="bg-red-400 text-white border border-black rounded px-2 py-1 text-xs font-black shadow-[1px_1px_0px_rgba(0,0,0,1)] active:translate-y-0.5"
                        >
                          -
                        </button>
                      </div>
                    </td>

                    <!-- Edit & Delete Control Actions (Owner Only) -->
                    <td class="p-4 text-center" v-if="currentUserRole === 'owner'">
                      <div class="flex items-center gap-2 justify-center">
                        <button 
                          @click="editProduct(product)"
                          class="bg-blue-400 text-black border-2 border-black rounded-lg px-3 py-1 font-black text-xs hover:bg-blue-500 shadow-[2px_2px_0px_rgba(0,0,0,1)] active:translate-y-0.5"
                        >
                          تعديل
                        </button>
                        <button 
                          @click="deleteProduct(product.id)"
                          class="bg-red-500 text-white border-2 border-black rounded-lg px-3 py-1 font-black text-xs hover:bg-red-600 shadow-[2px_2px_0px_rgba(0,0,0,1)] active:translate-y-0.5"
                        >
                          حذف
                        </button>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <!-- 3. VAULT & EXPENSES VIEW -->
          <section v-if="activeTab === 'vault'" class="space-y-6 animate-fade-in">
            
            <!-- Session Status Dashboard -->
            <div 
              class="border-4 p-6 rounded-2xl shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] bg-white text-black border-black space-y-4"
            >
              <h2 class="text-2xl font-black border-b-4 border-black pb-2 flex justify-between items-center text-black">
                <span>{{ activeLang.vaultTitle }}</span>
                <span class="text-sm font-bold bg-gray-200 px-3 py-1 border border-black rounded">
                  {{ isSessionActive ? activeLang.activeSession : activeLang.sessionClosed }}
                </span>
              </h2>

              <!-- Session is closed -->
              <div v-if="!isSessionActive" class="py-6 flex flex-col items-center space-y-4">
                <div class="max-w-md w-full text-center space-y-3">
                  <label class="block font-black text-md">{{ activeLang.startingCashLabel }} ({{ activeLang.currency }})</label>
                  <input 
                    type="number" 
                    v-model="startingCash" 
                    class="w-full border-4 border-black p-3 text-center text-2xl font-black rounded-xl text-black bg-yellow-100" 
                  />
                  <button 
                    @click="startSession"
                    class="w-full bg-[#facc15] hover:bg-yellow-500 text-black font-black py-4 border-4 border-black rounded-xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] text-lg transition active:translate-y-0.5 active:shadow-none"
                  >
                    {{ activeLang.startSessionBtn }}
                  </button>
                </div>
              </div>

              <!-- Session is active -->
              <div v-else class="space-y-6">
                <!-- Vault Totals -->
                <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <div class="bg-blue-200 text-black border-4 border-black p-6 rounded-xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] text-center font-black">
                    <span class="text-xs font-black opacity-80">{{ activeLang.startingCashLabel }}</span>
                    <p class="text-lg md:text-xl font-black mt-2">
                      {{ startingCash.toLocaleString() }} {{ activeLang.currency }}
                    </p>
                  </div>
                  <div class="bg-green-200 text-black border-4 border-black p-6 rounded-xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] text-center font-black">
                    <span class="text-xs font-black opacity-80">{{ activeLang.revenue }}</span>
                    <p class="text-lg md:text-xl font-black mt-2">
                      {{ totalRevenue.toLocaleString() }} {{ activeLang.currency }}
                    </p>
                  </div>
                  <div class="bg-red-200 text-black border-4 border-black p-6 rounded-xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] text-center font-black">
                    <span class="text-xs font-black opacity-80">{{ activeLang.totalExp }}</span>
                    <p class="text-lg md:text-xl font-black mt-2">
                      {{ totalExpenses.toLocaleString() }} {{ activeLang.currency }}
                    </p>
                  </div>
                  <div 
                    class="border-4 border-black p-6 rounded-xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] text-center font-black"
                    :class="currentUserPermissions.canSeeWholesale ? 'bg-[#facc15] text-black animate-pulse' : 'bg-gray-200 text-black opacity-50'"
                  >
                    <span class="text-xs font-black opacity-80">{{ activeLang.netProfit }}</span>
                    <p class="text-lg md:text-xl font-black mt-2" v-if="currentUserPermissions.canSeeWholesale">
                      {{ netProfit.toLocaleString() }} {{ activeLang.currency }}
                    </p>
                    <p class="text-lg font-bold mt-2" v-else>🔒 {{ activeLang.owner }}</p>
                  </div>
                </div>

                <div class="flex flex-col sm:flex-row gap-4 justify-between items-center bg-gray-50 border-2 border-black p-4 rounded-xl">
                  <span class="font-bold text-xs">بداية تسجيل الدخل: {{ sessionStartTime }}</span>
                  <div class="flex gap-2">
                    <button 
                      @click="isZReportModalOpen = true"
                      class="bg-gray-200 hover:bg-gray-300 text-black border-4 border-black rounded-xl py-2 px-4 font-black text-xs transition shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
                    >
                      {{ activeLang.printZReport }} 📊
                    </button>
                    <button 
                      @click="endSession"
                      class="bg-red-500 hover:bg-red-600 text-white font-black py-2 px-6 border-4 border-black rounded-xl shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] text-xs active:translate-y-0.5 active:shadow-none"
                    >
                      {{ activeLang.endSessionBtn }}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- Vault Details Grid -->
            <div v-if="isSessionActive" class="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              <!-- Log Expense -->
              <div 
                class="border-4 rounded-xl p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] bg-white text-black border-black"
              >
                <h3 class="text-lg font-black mb-4 border-b-4 border-black pb-2 text-black">
                  {{ activeLang.addExpenseTitle }}
                </h3>
                <div v-if="!currentUserPermissions.canLogExpenses" class="p-6 text-center text-red-500 font-bold">
                  🔒 عذراً، لا تمتلك صلاحية إضافة مصروفات اليوم.
                </div>
                <form v-else @submit.prevent="addExpense" class="space-y-4">
                  <div>
                    <label class="block text-xs font-black mb-1 opacity-70 text-black">{{ activeLang.expenseDesc }}</label>
                    <input 
                      v-model="newExpense.descriptionAr"
                      type="text" 
                      placeholder="فاتورة كهرباء"
                      class="w-full border-2 border-black p-2 rounded text-black font-black bg-white"
                      required
                    />
                  </div>
                  <div>
                    <label class="block text-xs font-black mb-1 opacity-70 text-black">{{ activeLang.expenseAmount }} ({{ activeLang.currency }})</label>
                    <input 
                      v-model="newExpense.amount"
                      type="number" 
                      class="w-full border-2 border-black p-2 rounded text-black font-black bg-white"
                      required
                    />
                  </div>
                  <button 
                    type="submit"
                    class="w-full bg-[#facc15] hover:bg-yellow-500 text-black font-black py-2 border-2 border-black rounded shadow active:translate-y-0.5 transition"
                  >
                    {{ activeLang.addExpenseBtn }}
                  </button>
                </form>

                <!-- List Expenses -->
                <div class="mt-6 space-y-2 max-h-40 overflow-y-auto">
                  <div 
                    v-for="exp in expenses" 
                    :key="exp.id"
                    class="flex justify-between items-center border-2 border-black/50 p-2 rounded bg-gray-50 text-black text-sm font-black"
                  >
                    <span>
                      {{ currentLang === 'ar' ? exp.descriptionAr : exp.descriptionEn }}
                    </span>
                    <span class="font-black text-red-600">{{ exp.amount.toLocaleString() }} {{ activeLang.currency }}</span>
                  </div>
                </div>
              </div>

              <!-- Sales Activity Log with Reprint capability -->
              <div 
                class="border-4 rounded-xl p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] bg-white text-black border-black"
              >
                <h3 class="text-lg font-black mb-4 border-b-4 border-black pb-2 text-black">
                  {{ activeLang.recentSales }}
                </h3>
                <div class="space-y-3 max-h-80 overflow-y-auto">
                  <div 
                    v-for="sale in reversedSales" 
                    :key="sale.id"
                    class="flex justify-between items-center border-2 border-black p-3 rounded-lg bg-gray-50 text-black text-sm"
                  >
                    <div>
                      <h4 class="font-black text-black">
                        {{ activeLang.receiptNo }}: {{ sale.id.toString().slice(-6) }}
                      </h4>
                      <p class="text-xs opacity-80 mt-1">
                        {{ (sale.items || []).length }} قطع | الوقت: {{ sale.time }}
                      </p>
                      <span class="text-[10px] text-gray-500 block">البائع: {{ sale.employee }}</span>
                    </div>
                    
                    <div class="flex items-center gap-3 text-left">
                      <div>
                        <p class="font-black text-green-700">
                          {{ sale.total.toLocaleString() }} {{ activeLang.currency }}
                        </p>
                      </div>
                      <button 
                        v-if="currentUserPermissions.canPrint"
                        @click="reprintSale(sale)"
                        class="bg-[#facc15] hover:bg-yellow-500 text-black border-2 border-black rounded-lg px-2.5 py-1 text-xs font-black shadow-[1px_1px_0px_rgba(0,0,0,1)] active:translate-y-0.5"
                      >
                        {{ activeLang.reprintBtn }}
                      </button>
                    </div>
                  </div>
                  <div v-if="sales.length === 0" class="text-center py-10 opacity-70 font-black text-gray-500">
                    لم يتم تسجيل مبيعات اليوم
                  </div>
                </div>
              </div>

            </div>

            <!-- PAST REPORTS HISTORY -->
            <div 
              class="border-4 rounded-2xl p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] bg-white text-black border-black space-y-4 animate-fade-in"
            >
              <h3 class="text-lg font-black border-b-4 border-black pb-2 text-black">{{ activeLang.sessionHistoryTitle }}</h3>
              <div class="overflow-x-auto">
                <table class="w-full text-right border-collapse text-xs font-bold text-black">
                  <thead>
                    <tr class="bg-gray-100 border-b-2 border-black">
                      <th class="p-3">{{ activeLang.sessionDate }}</th>
                      <th class="p-3 text-center">{{ activeLang.startingCashLabel }}</th>
                      <th class="p-3 text-center">{{ activeLang.revenue }}</th>
                      <th class="p-3 text-center">{{ activeLang.totalExp }}</th>
                      <th class="p-3 text-center" v-if="currentUserPermissions.canSeeWholesale">{{ activeLang.netProfitText }}</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-black">
                    <tr v-if="sessionHistory.length === 0">
                      <td colspan="5" class="p-6 text-center text-gray-500 opacity-60 font-black">لا توجد سجلات لورديات سابقة</td>
                    </tr>
                    <tr v-for="hist in sessionHistory" :key="hist.id" class="hover:bg-gray-50">
                      <td class="p-3">
                        <p class="font-black">{{ hist.date }}</p>
                        <span class="text-[10px] text-gray-400">نهاية: {{ hist.endDate }}</span>
                      </td>
                      <td class="p-3 text-center">{{ hist.startingCash.toLocaleString() }}</td>
                      <td class="p-3 text-center text-green-700 font-black">{{ hist.revenue.toLocaleString() }}</td>
                      <td class="p-3 text-center text-red-600 font-black">{{ hist.expenses.toLocaleString() }}</td>
                      <td class="p-3 text-center text-blue-700 font-black" v-if="currentUserPermissions.canSeeWholesale">
                        {{ hist.netProfit.toLocaleString() }} {{ activeLang.currency }}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          <!-- 4. SETTINGS VIEW -->
          <section v-if="activeTab === 'settings'" class="max-w-3xl mx-auto space-y-6 animate-fade-in">
            <div 
              class="border-4 rounded-xl p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] space-y-6 bg-white text-black border-black"
            >
              <h2 class="text-2xl font-black border-b-4 pb-2 text-black border-black font-cairo">
                {{ activeLang.tabSettings }}
              </h2>

              <!-- Theme Toggle -->
              <div 
                class="flex justify-between items-center border-4 p-4 rounded-lg text-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] border-black"
                :class="isDarkMode ? 'bg-black text-[#facc15] border-[#facc15]' : 'bg-[#facc15] text-black'"
              >
                <span class="font-black text-md">
                  {{ isDarkMode ? activeLang.themeDark : activeLang.themeLight }}
                </span>
                <button 
                  @click="isDarkMode = !isDarkMode"
                  class="font-black px-4 py-2 border-2 border-black rounded-lg active:translate-y-0.5 transition shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] bg-black text-[#facc15]"
                >
                  🌙 Toggle Theme
                </button>
              </div>

              <!-- Increment Step Adjustments -->
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div class="border-4 p-4 rounded-lg bg-gray-50 text-black border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
                  <label class="block font-black mb-2">{{ activeLang.incOil }}</label>
                  <input type="number" step="0.1" v-model="oilIncrement" class="w-full border-2 border-black p-2 rounded font-bold" />
                </div>
                <div class="border-4 p-4 rounded-lg bg-gray-50 text-black border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
                  <label class="block font-black mb-2">{{ activeLang.incItem }}</label>
                  <input type="number" step="1" v-model="itemIncrement" class="w-full border-2 border-black p-2 rounded font-bold" />
                </div>
              </div>

              <!-- RECEIPT PRINTING CONFIGURATION -->
              <div class="border-4 p-6 rounded-xl border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] bg-gray-50 text-black space-y-4">
                <h3 class="text-lg font-black border-b-2 border-black pb-2">{{ activeLang.printSettings }}</h3>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <label class="flex items-center gap-2 font-bold cursor-pointer">
                    <input type="checkbox" v-model="printShowLogo" class="w-5 h-5 border-2 border-black rounded" />
                    <span>{{ activeLang.showLogo }}</span>
                  </label>
                  <label class="flex items-center gap-2 font-bold cursor-pointer">
                    <input type="checkbox" v-model="printShowSubtitle" class="w-5 h-5 border-2 border-black rounded" />
                    <span>{{ activeLang.showSub }}</span>
                  </label>
                  <label class="flex items-center gap-2 font-bold cursor-pointer">
                    <input type="checkbox" v-model="printShowAddress" class="w-5 h-5 border-2 border-black rounded" />
                    <span>{{ activeLang.showAddress }}</span>
                  </label>
                  <label class="flex items-center gap-2 font-bold cursor-pointer">
                    <input type="checkbox" v-model="printShowEmployee" class="w-5 h-5 border-2 border-black rounded" />
                    <span>{{ activeLang.showEmp }}</span>
                  </label>
                  <div class="space-y-1">
                    <label class="block font-bold text-xs">{{ activeLang.colorMode }}</label>
                    <select v-model="printColorMode" class="w-full border-2 border-black p-2 rounded font-bold">
                      <option value="bw">{{ activeLang.colorModeBW }}</option>
                      <option value="color">{{ activeLang.colorModeColor }}</option>
                    </select>
                  </div>
                  <div>
                    <label class="block font-bold text-xs">{{ activeLang.siteAddressLabel }}</label>
                    <input type="text" v-model="siteAddress" class="w-full border-2 border-black p-2 rounded font-bold" />
                  </div>
                </div>
                <div class="pt-2">
                  <label class="block font-bold mb-1 text-xs">{{ activeLang.footerMsgLabel }}</label>
                  <input type="text" v-model="printFooterMessage" class="w-full border-2 border-black p-2 rounded font-bold" />
                </div>
              </div>

              <!-- Font Size Adjustment -->
              <div class="flex justify-between items-center border-4 p-4 rounded-lg bg-gray-50 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] text-black border-black">
                <span class="font-black text-md">
                  {{ activeLang.fontSizeLabel }}
                </span>
                <div class="flex gap-2">
                  <button 
                    @click="fontSize = 'small'"
                    class="px-3 py-1.5 border-2 border-black font-black rounded-lg transition"
                    :class="fontSize === 'small' ? 'bg-[#facc15] text-black' : 'bg-white text-black'"
                  >
                    {{ activeLang.sizeSmall }}
                  </button>
                  <button 
                    @click="fontSize = 'medium'"
                    class="px-3 py-1.5 border-2 border-black font-black rounded-lg transition"
                    :class="fontSize === 'medium' ? 'bg-[#facc15] text-black' : 'bg-white text-black'"
                  >
                    {{ activeLang.sizeMedium }}
                  </button>
                  <button 
                    @click="fontSize = 'large'"
                    class="px-3 py-1.5 border-2 border-black font-black rounded-lg transition"
                    :class="fontSize === 'large' ? 'bg-[#facc15] text-black' : 'bg-white text-black'"
                  >
                    {{ activeLang.sizeLarge }}
                  </button>
                </div>
              </div>

              <!-- Language Select -->
              <div class="flex justify-between items-center border-4 p-4 rounded-lg bg-gray-50 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] text-black border-black">
                <span class="font-black text-md">
                  {{ activeLang.langSelect }}
                </span>
                <div class="flex gap-2">
                  <button 
                    @click="currentLang = 'ar'"
                    class="px-5 py-2 border-2 border-black font-black rounded-lg shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 transition"
                    :class="currentLang === 'ar' ? 'bg-[#facc15] text-black' : 'bg-white text-black'"
                  >
                    العربية
                  </button>
                  <button 
                    @click="currentLang = 'en'"
                    class="px-5 py-2 border-2 border-black font-black rounded-lg shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 transition"
                    :class="currentLang === 'en' ? 'bg-[#facc15] text-black' : 'bg-white text-black'"
                  >
                    English
                  </button>
                </div>
              </div>

              <!-- OWNER PRIVILEGES: USER MANAGEMENT & CREDENTIALS -->
              <div 
                v-if="currentUserRole === 'owner'" 
                class="border-4 p-6 rounded-xl border-dashed border-black mt-8 space-y-6"
              >
                <h3 class="text-xl font-black border-b-2 border-black pb-2 text-black">
                  👥 {{ activeLang.userManagement }}
                </h3>
                
                <form @submit.prevent="editingEmployeeIdx === null ? createEmployee() : saveEmployeeEdits()" class="space-y-4 text-xs font-bold bg-gray-50 p-4 border-2 border-black rounded-xl">
                  <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label class="block mb-1">{{ activeLang.empName }}</label>
                      <input type="text" v-model="newEmpName" class="w-full border-2 border-black p-2 rounded text-black bg-white" placeholder="مثال: أحمد" required />
                    </div>
                    <div>
                      <label class="block mb-1">{{ activeLang.empPass }}</label>
                      <input type="text" v-model="newEmpPass" class="w-full border-2 border-black p-2 rounded text-black bg-white" placeholder="رمز المرور" required />
                    </div>
                  </div>

                  <div class="flex flex-col md:flex-row gap-4 pt-2 text-black">
                    <label class="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" v-model="newEmpPermWholesale" class="w-4 h-4 border-2 border-black rounded bg-white text-black" />
                      <span>{{ activeLang.permWholesale }}</span>
                    </label>
                    <label class="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" v-model="newEmpPermExpenses" class="w-4 h-4 border-2 border-black rounded bg-white text-black" />
                      <span>{{ activeLang.permExpenses }}</span>
                    </label>
                    <label class="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" v-model="newEmpPermPrint" class="w-4 h-4 border-2 border-black rounded bg-white text-black" />
                      <span>{{ activeLang.permPrint }}</span>
                    </label>
                  </div>

                  <div class="flex gap-2">
                    <button 
                      type="submit"
                      class="bg-[#facc15] text-black font-black py-2.5 px-6 rounded-xl border-2 border-black shadow-[2px_2px_0px_rgba(0,0,0,0.5)] active:translate-y-0.5 transition"
                    >
                      {{ editingEmployeeIdx === null ? activeLang.addEmpBtn : (currentLang === 'ar' ? 'حفظ التعديلات' : 'Save Changes') }}
                    </button>
                    <button 
                      v-if="editingEmployeeIdx !== null"
                      type="button"
                      @click="cancelEmployeeEdit"
                      class="bg-gray-300 hover:bg-gray-400 text-black font-black py-2.5 px-6 rounded-xl border-2 border-black active:translate-y-0.5 transition"
                    >
                      {{ currentLang === 'ar' ? 'إلغاء' : 'Cancel' }}
                    </button>
                  </div>
                </form>

                <div class="space-y-2 mt-4">
                  <div 
                    v-for="(emp, idx) in employeeAccounts" 
                    :key="idx" 
                    class="flex flex-col md:flex-row justify-between items-start md:items-center bg-yellow-50 border-2 border-black p-3 rounded-lg text-xs text-black border-black"
                  >
                    <div>
                      <p class="font-black text-black">{{ emp.username }}</p>
                      <p class="text-gray-600 font-mono">الرمز: {{ emp.password }}</p>
                      <div class="flex gap-2 text-gray-500 mt-2 font-bold">
                        <span :class="emp.permissions.canSeeWholesale ? 'text-green-700 font-black' : 'text-gray-400'">• رؤية الجملة</span>
                        <span :class="emp.permissions.canLogExpenses ? 'text-green-700 font-black' : 'text-gray-400'">• تسجيل مصاريف</span>
                        <span :class="emp.permissions.canPrint ? 'text-green-700 font-black' : 'text-gray-400'">• طباعة فواتير</span>
                      </div>
                    </div>
                    <div class="flex gap-2 mt-3 md:mt-0">
                      <button 
                        @click="startEditEmployee(idx)"
                        type="button"
                        class="bg-blue-400 text-black border border-black rounded px-2.5 py-1 text-xs font-black shadow-[1px_1px_0px_rgba(0,0,0,1)] active:translate-y-0.5"
                      >
                        تعديل
                      </button>
                      <button 
                        @click="deleteEmployee(idx)"
                        type="button"
                        class="bg-red-400 text-white border border-black rounded px-2.5 py-1 text-xs font-black shadow-[1px_1px_0px_rgba(0,0,0,1)] active:translate-y-0.5"
                      >
                        حذف
                      </button>
                    </div>
                  </div>
                </div>

                <!-- OWNER PASSWORD CHANGE -->
                <div class="border-t-2 border-black pt-4 space-y-3">
                  <h4 class="font-black text-sm text-black">{{ activeLang.changeOwnerPass }}</h4>
                  <div class="flex gap-2">
                    <input 
                      type="text" 
                      v-model="ownerPassword" 
                      :placeholder="activeLang.newOwnerPassLabel"
                      class="border-2 border-black p-2 rounded font-black text-black bg-white flex-1" 
                    />
                    <button 
                      @click="updateOwnerPassword"
                      class="bg-[#facc15] text-black font-black border-2 border-black rounded-lg px-6 py-2 active:translate-y-0.5 transition shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] text-xs"
                    >
                      حفظ الرمز
                    </button>
                  </div>
                </div>

                <!-- BACKUP & RESTORE DATA -->
                <div class="border-t-2 border-black pt-4 space-y-3">
                  <h4 class="font-black text-sm text-black">💾 النسخ الاحتياطي واستعادة البيانات (Backup & Restore)</h4>
                  <p class="text-xs font-bold text-gray-600">
                    تصدير كافة المنتجات والمبيعات والمصاريف والحسابات في ملف واحد لحفظه كنسخة احتياطية، أو استعراض ملف نسخة احتياطية سابق لاسترجاعها.
                  </p>
                  <div class="flex flex-col sm:flex-row gap-3 pt-2">
                    <button 
                      @click="exportBackup"
                      type="button"
                      class="flex-1 bg-green-500 hover:bg-green-600 text-white font-black py-3 border-4 border-black rounded-xl shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 active:shadow-none transition text-xs text-center"
                    >
                      📥 تصدير نسخة احتياطية (Export Backup)
                    </button>
                    
                    <div class="flex-1 relative">
                      <input 
                        type="file" 
                        id="import-backup-file" 
                        accept=".json" 
                        @change="importBackup" 
                        class="hidden" 
                      />
                      <label 
                        for="import-backup-file"
                        class="block w-full bg-blue-500 hover:bg-blue-600 text-white font-black py-3 border-4 border-black rounded-xl shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 active:shadow-none transition text-xs text-center cursor-pointer"
                      >
                        📤 استيراد نسخة احتياطية (Import Backup)
                      </label>
                    </div>
                  </div>
                </div>

              </div>

              <!-- OWNER BRANDING SETTINGS -->
              <div 
                v-if="currentUserRole === 'owner'" 
                class="border-4 p-6 rounded-xl border-dashed mt-8 space-y-4 border-black text-black"
              >
                <h3 class="text-lg font-black border-b-2 pb-2 border-black">
                  {{ activeLang.customBranding }}
                </h3>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label class="block text-xs font-black mb-1 opacity-85">{{ activeLang.siteNameLabel }}</label>
                    <input type="text" v-model="siteName" class="w-full border-2 border-black p-2 rounded text-black font-bold" />
                  </div>
                  <div>
                    <label class="block text-xs font-black mb-1 opacity-85">{{ activeLang.siteSubLabel }}</label>
                    <input type="text" v-model="siteSubtitle" class="w-full border-2 border-black p-2 rounded text-black font-bold" />
                  </div>
                  <div>
                    <label class="block text-xs font-black mb-1 opacity-85">{{ activeLang.siteLogoLabel }}</label>
                    <input type="text" v-model="siteLogo" class="w-full border-2 border-black p-2 rounded text-black font-bold" />
                  </div>
                  <div>
                    <label class="block text-xs font-black mb-1 opacity-85">{{ activeLang.siteAddressLabel }}</label>
                    <input type="text" v-model="siteAddress" class="w-full border-2 border-black p-2 rounded text-black font-bold" />
                  </div>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  <div>
                    <label class="block text-xs font-black mb-1 opacity-85">{{ activeLang.colorBgLabel }}</label>
                    <input type="color" v-model="sitePrimaryColor" class="w-full h-12 border-2 border-black rounded cursor-pointer" />
                  </div>
                  <div>
                    <label class="block text-xs font-black mb-1 opacity-85">{{ activeLang.colorTxtLabel }}</label>
                    <input type="color" v-model="siteSecondaryColor" class="w-full h-12 border-2 border-black rounded cursor-pointer" />
                  </div>
                </div>
              </div>

            </div>
          </section>

        </div>
      </main>

      <!-- PRINT RECEIPT TEMPLATE -->
      <div 
        v-if="activePrintTarget === 'receipt' && printReceiptData"
        class="hidden print:block print-receipt-wrapper font-cairo bg-white text-black p-6"
        :class="printColorMode === 'bw' ? 'bw-receipt' : 'color-receipt'"
      >
        <div class="text-center space-y-2 border-b-2 border-dashed border-black pb-4">
          <div v-if="printShowLogo" class="text-4xl">{{ siteLogo }}</div>
          <h2 class="text-xl font-black text-black">{{ siteName }}</h2>
          <p v-if="printShowSubtitle" class="text-xs font-bold text-black">{{ siteSubtitle }}</p>
          <p v-if="printShowAddress" class="text-xs font-bold text-black opacity-80">{{ siteAddress }}</p>
          <div class="text-xs space-y-1 pt-2 opacity-80 text-black">
            <p>التاريخ: {{ new Date().toLocaleString() }}</p>
            <p v-if="printShowEmployee">الموظف: {{ printReceiptData.employee }}</p>
          </div>
        </div>

        <table class="w-full text-right my-4 text-xs font-bold divide-y divide-black text-black">
          <thead>
            <tr class="pb-2">
              <th class="py-2">القطعة / Item</th>
              <th class="py-2 text-center">الكمية</th>
              <th class="py-2 text-left">السعر</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-dashed divide-black">
            <tr v-for="item in printReceiptData.items" :key="item.id">
              <td class="py-2 text-black">
                {{ currentLang === 'ar' ? item.nameAr : item.nameEn }}
              </td>
              <td class="py-2 text-center text-black">
                {{ item.quantity }} {{ item.category === 'Oil' ? activeLang.liters : activeLang.pcs }}
              </td>
              <td class="py-2 text-left text-black">
                {{ (item.retailPrice * item.quantity).toLocaleString() }}
              </td>
            </tr>
          </tbody>
        </table>

        <div class="border-t-2 border-black pt-3 space-y-2 text-sm font-black text-left text-black">
          <div class="flex justify-between">
            <span>إجمالي الفاتورة:</span>
            <span>{{ printReceiptData.total.toLocaleString() }} {{ activeLang.currency }}</span>
          </div>
        </div>

        <div class="text-center border-t-2 border-dashed border-black pt-4 mt-4 text-xs font-bold text-black">
          <p>{{ printFooterMessage }}</p>
        </div>
      </div>

      <!-- SELECTIVE Z-REPORT PRINT TEMPLATE -->
      <div 
        v-if="activePrintTarget === 'zreport'"
        class="hidden print:block print-receipt-wrapper font-cairo bg-white text-black p-6"
      >
        <div class="text-center space-y-2 border-b-4 border-double border-black pb-4">
          <div class="text-4xl">{{ siteLogo }}</div>
          <h2 class="text-xl font-black text-black">تقرير حساب الدخل (Z-Report)</h2>
          <p class="text-xs font-bold text-black">{{ siteName }}</p>
          <p class="text-[10px] text-gray-500">مستخرج بتاريخ: {{ new Date().toLocaleString() }}</p>
        </div>

        <!-- Section A: Vault Cash Status (Selective) -->
        <div v-if="printZVault" class="py-4 border-b-2 border-dashed border-black space-y-1">
          <h4 class="font-black text-sm border-b border-black pb-1">📊 حالة الخزنة والنقدية</h4>
          <div class="flex justify-between text-xs py-1">
            <span>كاش الافتتاح:</span>
            <span>{{ startingCash.toLocaleString() }} {{ activeLang.currency }}</span>
          </div>
          <div class="flex justify-between text-xs py-1">
            <span>إجمالي الإيراد (المبيعات):</span>
            <span class="text-green-700">{{ totalRevenue.toLocaleString() }} {{ activeLang.currency }}</span>
          </div>
          <div class="flex justify-between text-xs py-1">
            <span>إجمالي المصروفات:</span>
            <span class="text-red-700">{{ totalExpenses.toLocaleString() }} {{ activeLang.currency }}</span>
          </div>
          <div class="flex justify-between text-xs font-black border-t border-black pt-1">
            <span>المبلغ الصافي الفعلي بالخزنة:</span>
            <span>{{ netVaultCash.toLocaleString() }} {{ activeLang.currency }}</span>
          </div>
        </div>

        <!-- Section B: Sales Log (Selective) -->
        <div v-if="printZSales" class="py-4 border-b-2 border-dashed border-black space-y-1">
          <h4 class="font-black text-sm border-b border-black pb-1">🛒 تفاصيل المبيعات المسجلة</h4>
          <table class="w-full text-right text-[10px] divide-y divide-black">
            <thead>
              <tr>
                <th class="py-1">رقم الفاتورة</th>
                <th class="py-1 text-center">التفاصيل</th>
                <th class="py-1 text-left">المجموع</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-200">
              <tr v-for="sale in sales" :key="sale.id">
                <td class="py-1">#{{ sale.id.toString().slice(-6) }}</td>
                <td class="py-1 text-center">{{ (sale.items || []).length }} عناصر ({{ sale.time }})</td>
                <td class="py-1 text-left">{{ sale.total.toLocaleString() }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Section C: Expenses Log (Selective) -->
        <div v-if="printZExpenses" class="py-4 border-b-2 border-dashed border-black space-y-1">
          <h4 class="font-black text-sm border-b border-black pb-1">📉 كشف المصروفات المسجلة</h4>
          <table class="w-full text-right text-[10px] divide-y divide-black">
            <thead>
              <tr>
                <th class="py-1">البيان</th>
                <th class="py-1 text-left">المبلغ</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-200">
              <tr v-for="exp in expenses" :key="exp.id">
                <td class="py-1">{{ currentLang === 'ar' ? exp.descriptionAr : exp.descriptionEn }}</td>
                <td class="py-1 text-left text-red-600">{{ exp.amount.toLocaleString() }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Section D: Profits and Purchase Pricing -->
        <div v-if="printZProfits && currentUserPermissions.canSeeWholesale" class="py-4 space-y-1">
          <h4 class="font-black text-sm border-b border-black pb-1">💵 تقرير الأرباح (سرية المالك)</h4>
          <div class="flex justify-between text-xs font-black py-1">
            <span>صافي الربح الكلي لليوم:</span>
            <span class="text-blue-700">{{ netProfit.toLocaleString() }} {{ activeLang.currency }}</span>
          </div>
        </div>

        <div class="text-center border-t-4 border-double border-black pt-4 mt-6 text-xs font-bold text-black">
          <p>شركة المهندس اويل - تقرير حساب الدخل اليومي</p>
        </div>
      </div>
    </template>

    <!-- Z-REPORT SELECTION MODAL -->
    <div 
      v-if="isZReportModalOpen" 
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm no-print"
    >
      <div 
        class="w-full max-w-md bg-white text-black border-8 border-black p-6 rounded-2xl shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] space-y-6"
      >
        <h3 class="text-xl font-black text-black border-b-4 border-black pb-2">
          {{ activeLang.printZModalTitle }}
        </h3>
        <div class="space-y-4 text-sm font-bold">
          <label class="flex items-center gap-3 cursor-pointer">
            <input type="checkbox" v-model="printZVault" class="w-5 h-5 border-2 border-black rounded" />
            <span>{{ activeLang.printZVaultCheck }}</span>
          </label>
          <label class="flex items-center gap-3 cursor-pointer">
            <input type="checkbox" v-model="printZSales" class="w-5 h-5 border-2 border-black rounded" />
            <span>{{ activeLang.printZSalesCheck }}</span>
          </label>
          <label class="flex items-center gap-3 cursor-pointer">
            <input type="checkbox" v-model="printZExpenses" class="w-5 h-5 border-2 border-black rounded" />
            <span>{{ activeLang.printZExpensesCheck }}</span>
          </label>
          <label 
            v-if="currentUserPermissions.canSeeWholesale" 
            class="flex items-center gap-3 cursor-pointer text-blue-700"
          >
            <input type="checkbox" v-model="printZProfits" class="w-5 h-5 border-2 border-black rounded" />
            <span>{{ activeLang.printZProfitsCheck }} 🔑</span>
          </label>
        </div>
        <div class="flex gap-2">
          <button 
            @click="isZReportModalOpen = false"
            class="flex-1 bg-gray-200 border-2 border-black rounded-lg py-2 font-black transition text-sm"
          >
            إلغاء
          </button>
          <button 
            @click="triggerZReportPrint"
            class="flex-2 bg-[#facc15] hover:bg-yellow-500 text-black font-black py-2 px-4 border-4 border-black rounded-xl shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] text-sm transition"
          >
            {{ activeLang.confirmPrint }}
          </button>
        </div>
      </div>
    </div>

    <!-- INVENTORY ADD MODAL -->
    <div 
      v-if="isAddModalOpen" 
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm no-print"
    >
      <div 
        class="w-full max-w-lg bg-white text-black border-8 border-black p-6 rounded-2xl shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] space-y-4 animate-fade-in"
      >
        <div class="flex justify-between items-center border-b-4 border-black pb-2">
          <h3 class="text-xl font-black text-orange-600">{{ activeLang.addProdBtn }}</h3>
          <button @click="isAddModalOpen = false" class="text-2xl font-black">✕</button>
        </div>

        <form @submit.prevent="addProduct" class="space-y-4 text-xs font-black">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block mb-1">اسم القطعة (عربي) *</label>
              <input v-model="newProduct.nameAr" type="text" class="w-full border-2 border-black p-2 rounded" required />
            </div>
            <div>
              <label class="block mb-1">اسم القطعة (English)</label>
              <input v-model="newProduct.nameEn" type="text" class="w-full border-2 border-black p-2 rounded" />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block mb-1">العلامة التجارية</label>
              <input v-model="newProduct.brand" type="text" class="w-full border-2 border-black p-2 rounded" />
            </div>
            <div>
              <label class="block mb-1">التصنيف</label>
              <select v-model="newProduct.category" class="w-full border-2 border-black p-2 rounded">
                <option value="Oil">زيوت (Liters)</option>
                <option value="Oil Filter">فلاتر زيت (Pcs)</option>
                <option value="Air Filter">فلاتر هواء (Pcs)</option>
                <option value="Freshener">معطرات (Pcs)</option>
                <option value="Accessories">اكسسوارات (Pcs)</option>
              </select>
            </div>
          </div>

          <!-- Oils Specific Fields (Viscosity & Oil Type) -->
          <div v-if="newProduct.category === 'Oil'" class="grid grid-cols-2 gap-4 bg-yellow-50 p-3 border-2 border-black rounded-xl">
            <div>
              <label class="block mb-1">{{ activeLang.viscosityLabel }}</label>
              <input v-model="newProduct.viscosity" type="text" placeholder="5W-30" class="w-full border border-black p-2 rounded text-black bg-white" />
            </div>
            <div>
              <label class="block mb-1">{{ activeLang.oilTypeLabel }}</label>
              <select v-model="newProduct.oilType" class="w-full border border-black p-2 rounded text-black bg-white">
                <option>Fully Synthetic</option>
                <option>Semi-Synthetic</option>
                <option>Mineral</option>
              </select>
            </div>
          </div>

          <div class="grid grid-cols-1">
            <div>
              <label class="block mb-1">توافق السيارات</label>
              <input v-model="newProduct.compatibility" type="text" placeholder="تويوتا كورولا 2018-2022" class="w-full border-2 border-black p-2 rounded" />
            </div>
          </div>

          <div class="grid grid-cols-3 gap-2">
            <div>
              <label class="block mb-1">سعر الشراء ({{ activeLang.currency }}) *</label>
              <input v-model="newProduct.costPrice" type="number" class="w-full border-2 border-black p-2 rounded" required />
            </div>
            <div>
              <label class="block mb-1">سعر المفرد ({{ activeLang.currency }}) *</label>
              <input v-model="newProduct.retailPrice" type="number" class="w-full border-2 border-black p-2 rounded" required />
            </div>
            <div>
              <label class="block mb-1">سعر الجملة ({{ activeLang.currency }}) *</label>
              <input v-model="newProduct.wholesalePrice" type="number" class="w-full border-2 border-black p-2 rounded" required />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block mb-1">
                {{ newProduct.category === 'Oil' ? 'المخزون الأولي (باللتر)' : 'المخزون الأولي (بالقطعة)' }} *
              </label>
              <input v-model="newProduct.stockQuantity" type="number" step="0.01" class="w-full border-2 border-black p-2 rounded" required />
            </div>
            <div>
              <label class="block mb-1">حد التنبيه</label>
              <input v-model="newProduct.lowStockThreshold" type="number" step="0.1" class="w-full border-2 border-black p-2 rounded" required />
            </div>
          </div>

          <button 
            type="submit"
            class="w-full bg-[#facc15] hover:bg-yellow-500 text-black font-black py-3 border-4 border-black rounded-xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 transition text-md"
          >
            {{ activeLang.confirmAdd }}
          </button>
        </form>
      </div>
    </div>

    <!-- INVENTORY EDIT MODAL (Owner only) -->
    <div 
      v-if="isEditModalOpen && editingProduct" 
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm no-print"
    >
      <div 
        class="w-full max-w-lg bg-white text-black border-8 border-black p-6 rounded-2xl shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] space-y-4 animate-fade-in animate-fade-in"
      >
        <div class="flex justify-between items-center border-b-4 border-black pb-2">
          <h3 class="text-xl font-black text-blue-600">{{ activeLang.editProdTitle }}</h3>
          <button @click="isEditModalOpen = false; editingProduct = null;" class="text-2xl font-black">✕</button>
        </div>

        <form @submit.prevent="saveProductEdits" class="space-y-4 text-xs font-black">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block mb-1">اسم القطعة (عربي) *</label>
              <input v-model="editingProduct.nameAr" type="text" class="w-full border-2 border-black p-2 rounded" required />
            </div>
            <div>
              <label class="block mb-1">اسم القطعة (English)</label>
              <input v-model="editingProduct.nameEn" type="text" class="w-full border-2 border-black p-2 rounded" />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block mb-1">العلامة التجارية</label>
              <input v-model="editingProduct.brand" type="text" class="w-full border-2 border-black p-2 rounded" />
            </div>
            <div>
              <label class="block mb-1">التصنيف</label>
              <select v-model="editingProduct.category" class="w-full border-2 border-black p-2 rounded">
                <option value="Oil">زيوت (Liters)</option>
                <option value="Oil Filter">فلاتر زيت (Pcs)</option>
                <option value="Air Filter">فلاتر هواء (Pcs)</option>
                <option value="Freshener">معطرات (Pcs)</option>
                <option value="Accessories">اكسسوارات (Pcs)</option>
              </select>
            </div>
          </div>

          <!-- Oils Specific Fields (Viscosity & Oil Type) -->
          <div v-if="editingProduct.category === 'Oil'" class="grid grid-cols-2 gap-4 bg-yellow-50 p-3 border-2 border-black rounded-xl">
            <div>
              <label class="block mb-1">{{ activeLang.viscosityLabel }}</label>
              <input v-model="editingProduct.viscosity" type="text" class="w-full border border-black p-2 rounded text-black bg-white" />
            </div>
            <div>
              <label class="block mb-1">{{ activeLang.oilTypeLabel }}</label>
              <select v-model="editingProduct.oilType" class="w-full border border-black p-2 rounded text-black bg-white">
                <option>Fully Synthetic</option>
                <option>Semi-Synthetic</option>
                <option>Mineral</option>
              </select>
            </div>
          </div>

          <div class="grid grid-cols-1">
            <div>
              <label class="block mb-1">توافق السيارات</label>
              <input v-model="editingProduct.compatibility" type="text" class="w-full border-2 border-black p-2 rounded" />
            </div>
          </div>

          <div class="grid grid-cols-3 gap-2">
            <div>
              <label class="block mb-1">سعر الشراء ({{ activeLang.currency }}) *</label>
              <input v-model="editingProduct.costPrice" type="number" class="w-full border-2 border-black p-2 rounded" required />
            </div>
            <div>
              <label class="block mb-1">سعر المفرد ({{ activeLang.currency }}) *</label>
              <input v-model="editingProduct.retailPrice" type="number" class="w-full border-2 border-black p-2 rounded" required />
            </div>
            <div>
              <label class="block mb-1">سعر الجملة ({{ activeLang.currency }}) *</label>
              <input v-model="editingProduct.wholesalePrice" type="number" class="w-full border-2 border-black p-2 rounded" required />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block mb-1">
                {{ editingProduct.category === 'Oil' ? 'المخزون الحالي (باللتر)' : 'المخزون الحالي (بالقطعة)' }} *
              </label>
              <input v-model="editingProduct.stockQuantity" type="number" step="0.01" class="w-full border-2 border-black p-2 rounded" required />
            </div>
            <div>
              <label class="block mb-1">حد التنبيه</label>
              <input v-model="editingProduct.lowStockThreshold" type="number" step="0.1" class="w-full border-2 border-black p-2 rounded" required />
            </div>
          </div>

          <button 
            type="submit"
            class="w-full bg-[#facc15] hover:bg-yellow-500 text-black font-black py-3 border-4 border-black rounded-xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 transition text-md"
          >
            {{ activeLang.saveChanges }}
          </button>
        </form>
      </div>
    </div>

  </div>
</template>

<style>
@import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;700;900&display=swap');

.font-cairo {
  font-family: 'Cairo', sans-serif !important;
}

.rtl {
  direction: rtl;
}
.ltr {
  direction: ltr;
}

/* Print Rules */
@media print {
  body {
    background-color: #ffffff !important;
    color: #000000 !important;
    font-size: 12px;
  }
  .no-print {
    display: none !important;
  }
  .print-receipt-wrapper {
    display: block !important;
    width: 76mm; 
    margin: 0 auto;
    padding: 10px;
    box-sizing: border-box;
  }
  .bw-receipt {
    filter: grayscale(100%);
  }
}

/* Animations */
.animate-fade-in {
  animation: fadeIn 0.3s ease-out forwards;
}
@keyframes fadeIn {
  from { opacity: 0; transform: scale(0.95); }
  to { opacity: 1; transform: scale(1); }
}
</style>
