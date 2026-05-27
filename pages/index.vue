<script setup lang="ts">
import * as XLSX from 'xlsx'

const language = useState<'ar' | 'en'>('language', () => 'ar')
const toggleLanguage = () => language.value = language.value === 'ar' ? 'en' : 'ar'

const t = (key: string) => {
  const translations: Record<string, { ar: string, en: string }> = {
    'title': { ar: 'رؤى', en: 'Ru\'ya' },
    'subtitle': { ar: 'لوحة التحليلات الذكية المدعومة بالذكاء الاصطناعي', en: 'AI-Powered Analytics Dashboard' },
    'uploadBox': { ar: 'اضغط للرفع أو اسحب الملف هنا', en: 'Click to upload or drag file here' },
    'supportedFormats': { ar: 'يدعم Excel (.xlsx, .xls) و CSV', en: 'Supports Excel (.xlsx, .xls) and CSV' },
    'processing': { ar: 'جاري المعالجة...', en: 'Processing...' },
    'error': { ar: 'حدث خطأ', en: 'Error' },
    'analyzeFile': { ar: 'تحليل الملف', en: 'Analyze File' },
    'openFile': { ar: 'فتح الملف', en: 'Open File' },
    'closePreview': { ar: 'إغلاق المعاينة', en: 'Close Preview' },
    'fileUploaded': { ar: 'تم رفع الملف بنجاح!', en: 'File uploaded successfully!' },
    'chooseAction': { ar: 'اختر الإجراء:', en: 'Choose action:' },
    'rows': { ar: 'سجل', en: 'rows' },
    'columns': { ar: 'عمود', en: 'columns' },
    'logout': { ar: 'تسجيل الخروج', en: 'Logout' },
    'dashboardBtn': { ar: 'لوحة التحكم', en: 'Dashboard' },
    'archiveBtn': { ar: 'الأرشيف', en: 'Archive' },
  }
  return translations[key]?.[language.value] || key
}

const router = useRouter()
const isDarkMode = ref(false)
const isProcessing = ref(false)
const fileUploaded = ref(false)
const showFilePreview = ref(false)
const dashboardData = useState('dashboardData', () => [])
const dashboardColumns = useState('dashboardColumns', () => [])

const processFile = async (event: Event) => {
  const input = event.target as HTMLInputElement
  if (!input.files?.length) return

  isProcessing.value = true
  const file = input.files[0]

  try {
    const data = await file.arrayBuffer()
    const workbook = XLSX.read(data)
    const firstSheet = workbook.Sheets[workbook.SheetNames[0]]
    const jsonData = XLSX.utils.sheet_to_json(firstSheet)

    if (jsonData.length > 0) {
      dashboardData.value = jsonData
      dashboardColumns.value = Object.keys(jsonData[0])
      fileUploaded.value = true
    }
  } catch (e) {
    console.error(e)
    alert(t('error'))
  } finally {
    isProcessing.value = false
  }
}

const analyzeFile = () => router.push('/dashboard')
const openFilePreview = () => showFilePreview.value = true
const closePreview = () => showFilePreview.value = false
const logout = () => {
  document.cookie = 'sessionId=; path=/; max-age=0'
  router.push('/login')
}
</script>

<template>
  <div :dir="language === 'ar' ? 'rtl' : 'ltr'" :class="['min-h-screen font-sans transition-colors duration-500', isDarkMode ? 'bg-slate-900 text-slate-100' : 'bg-slate-50 text-slate-800']">
    
    <!-- Navigation Bar -->
    <nav :class="['sticky top-0 z-50 transition-all duration-300 backdrop-blur-xl border-b', isDarkMode ? 'bg-slate-900/80 border-slate-800' : 'bg-white/80 border-slate-200']">
      <div class="container mx-auto px-6 py-4 flex justify-between items-center">
        <div class="flex items-center gap-4">
          <div class="relative group">
            <div class="absolute -inset-1 bg-gradient-to-r from-primary-600 to-indigo-600 rounded-full blur opacity-25 group-hover:opacity-75 transition duration-1000 group-hover:duration-200"></div>
            <img src="/logo.svg" alt="رؤى Logo" class="relative h-10 w-auto object-contain" />
          </div>
          <h1 :class="['text-2xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r', isDarkMode ? 'from-white to-slate-400' : 'from-slate-900 to-slate-600']">
            {{ t('title') }}
          </h1>
        </div>
        
        <div class="flex items-center gap-3">
          <button @click="isDarkMode = !isDarkMode" :class="['btn-icon group', isDarkMode ? 'text-yellow-400 hover:bg-slate-800' : 'text-slate-500 hover:bg-slate-100 hover:text-orange-500']">
            <span class="group-hover:rotate-12 transition-transform inline-block">{{ isDarkMode ? '☀️' : '🌙' }}</span>
          </button>
          
          <button @click="toggleLanguage" :class="['px-4 py-2 rounded-xl text-sm font-bold transition-all duration-300 border', isDarkMode ? 'bg-slate-800 border-slate-700 text-slate-300 hover:border-primary-500 hover:text-primary-400' : 'bg-white border-slate-200 text-slate-600 hover:border-primary-500 hover:text-primary-600']">
            {{ language === 'ar' ? 'EN' : 'عربي' }}
          </button>
          
          <button @click="logout" :class="['btn-icon group', isDarkMode ? 'text-red-400 hover:bg-slate-800' : 'text-red-500 hover:bg-red-50']">
            <span class="group-hover:scale-110 transition-transform inline-block">🚪</span>
          </button>
        </div>
      </div>
    </nav>

    <!-- Main Content -->
    <main class="container mx-auto px-6 py-12">
      <div class="max-w-4xl mx-auto">
        
        <!-- Header -->
        <div class="text-center mb-12">
          <div class="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-primary-500 to-indigo-600 text-white text-4xl mb-6 shadow-lg shadow-primary-500/30">
            📊
          </div>
          <h2 :class="['text-4xl font-bold mb-4', isDarkMode ? 'text-white' : 'text-slate-900']">
            {{ t('subtitle') }}
          </h2>
        </div>

        <!-- Upload Area -->
        <div v-if="!fileUploaded" :class="['card-premium p-8 mb-8', isDarkMode ? 'bg-slate-800' : 'bg-white']">
          <div class="relative group cursor-pointer">
            <input type="file" @change="processFile" accept=".xlsx, .xls, .csv" class="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
            <div :class="['border-2 border-dashed rounded-2xl p-12 transition-all text-center', isDarkMode ? 'border-slate-600 group-hover:border-primary-500 bg-slate-900/50 group-hover:bg-slate-800' : 'border-slate-300 group-hover:border-primary-500 bg-slate-50 group-hover:bg-primary-50/50']">
              <div v-if="isProcessing" class="animate-pulse">
                <div class="w-16 h-16 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin mb-4 mx-auto"></div>
                <p :class="['text-xl font-semibold', isDarkMode ? 'text-primary-400' : 'text-primary-600']">{{ t('processing') }}</p>
              </div>
              <div v-else>
                <div class="text-6xl mb-4 group-hover:scale-110 transition-transform">📂</div>
                <p :class="['text-xl font-bold mb-2', isDarkMode ? 'text-white' : 'text-slate-900']">{{ t('uploadBox') }}</p>
                <p :class="['text-sm', isDarkMode ? 'text-slate-400' : 'text-slate-500']">{{ t('supportedFormats') }}</p>
              </div>
            </div>
          </div>
        </div>

        <!-- File Upload Success -->
        <div v-if="fileUploaded && !showFilePreview" :class="['card-premium p-8 mb-8', isDarkMode ? 'bg-slate-800' : 'bg-white']">
          <div class="bg-gradient-to-r from-emerald-500 to-green-600 rounded-2xl p-6 mb-6 text-white text-center">
            <div class="text-5xl mb-4">✅</div>
            <h3 class="text-2xl font-bold mb-2">{{ t('fileUploaded') }}</h3>
            <p class="text-emerald-50">{{ dashboardData.length }} {{ t('rows') }} • {{ dashboardColumns.length }} {{ t('columns') }}</p>
          </div>

          <p :class="['text-lg font-bold text-center mb-6', isDarkMode ? 'text-white' : 'text-slate-900']">{{ t('chooseAction') }}</p>
          
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button @click="analyzeFile" class="btn-primary py-4 rounded-xl font-semibold flex items-center justify-center gap-2 text-lg">
              <span>📊</span> {{ t('analyzeFile') }}
            </button>
            <button @click="openFilePreview" :class="['py-4 rounded-xl font-semibold flex items-center justify-center gap-2 text-lg border-2 transition-all', isDarkMode ? 'border-slate-600 text-slate-300 hover:border-primary-500 hover:bg-slate-700' : 'border-slate-200 text-slate-700 hover:border-primary-500 hover:bg-slate-50']">
              <span>👁️</span> {{ t('openFile') }}
            </button>
          </div>
        </div>

        <!-- File Preview Modal -->
        <div v-if="showFilePreview" :class="['card-premium p-6 mb-8', isDarkMode ? 'bg-slate-800' : 'bg-white']">
          <div class="flex justify-between items-center mb-4">
            <h3 :class="['text-xl font-bold', isDarkMode ? 'text-white' : 'text-slate-900']">{{ t('openFile') }}</h3>
            <button @click="closePreview" class="px-4 py-2 rounded-lg bg-red-500 text-white hover:bg-red-600 transition-colors font-semibold text-sm">
              ✕ {{ t('closePreview') }}
            </button>
          </div>
          
          <div :class="['overflow-x-auto max-h-96 rounded-xl border-2', isDarkMode ? 'border-slate-700' : 'border-slate-200']">
            <table class="w-full border-collapse text-sm">
              <thead :class="['sticky top-0', isDarkMode ? 'bg-slate-700 text-slate-200' : 'bg-slate-100 text-slate-700']">
                <tr>
                  <th v-for="col in dashboardColumns" :key="col" class="p-3 text-left font-bold whitespace-nowrap border-b-2 border-slate-300">
                    {{ col }}
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(row, i) in dashboardData.slice(0, 50)" :key="i" :class="['transition-colors', isDarkMode ? 'hover:bg-slate-700/50' : 'hover:bg-slate-50']">
                  <td v-for="col in dashboardColumns" :key="col" :class="['p-3 text-xs border-b', isDarkMode ? 'border-slate-700 text-slate-300' : 'border-slate-100 text-slate-600']">
                    {{ row[col] }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          
          <p :class="['text-xs mt-3', isDarkMode ? 'text-slate-500' : 'text-slate-400']">{{ language === 'ar' ? 'عرض أول 50 سجل' : 'Showing first 50 rows' }}</p>
          
          <button @click="analyzeFile" class="btn-primary w-full mt-4 py-3 rounded-xl font-semibold">
            📊 {{ t('analyzeFile') }}
          </button>
        </div>

        <!-- Navigation Buttons -->
        <div v-if="!fileUploaded" class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button @click="router.push('/dashboard')" class="btn-primary py-4 rounded-xl font-semibold flex items-center justify-center gap-2">
            <span>📊</span> {{ t('dashboardBtn') }}
          </button>
          <button @click="router.push('/archive')" :class="['py-4 rounded-xl font-semibold flex items-center justify-center gap-2 border-2 transition-all', isDarkMode ? 'border-slate-600 text-slate-300 hover:border-primary-500 hover:bg-slate-700' : 'border-slate-200 text-slate-700 hover:border-primary-500 hover:bg-slate-50']">
            <span>🗄️</span> {{ t('archiveBtn') }}
          </button>
        </div>

      </div>
    </main>
  </div>
</template>

<style scoped>
.card-premium {
  @apply rounded-3xl shadow-sm border transition-all duration-300;
}
.card-premium:hover {
  @apply shadow-xl transform -translate-y-1;
}
.dark .card-premium {
  @apply border-slate-700 shadow-none;
}
.dark .card-premium:hover {
  @apply shadow-xl shadow-black/20;
}

.btn-primary {
  @apply bg-primary-600 text-white hover:bg-primary-700 active:scale-95 transition-all shadow-lg shadow-primary-500/30 hover:shadow-primary-500/50;
}

.btn-icon {
  @apply p-2.5 rounded-xl transition-all duration-300 border border-transparent;
}
</style>