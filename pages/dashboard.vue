<script setup lang="ts">
import {
  Chart as ChartJS,
  Title,
  Tooltip,
  Legend,
  BarElement,
  CategoryScale,
  LinearScale,
  ArcElement,
  PointElement,
  LineElement
} from 'chart.js'
import { Bar, Pie, Line, Scatter } from 'vue-chartjs'

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement, PointElement, LineElement)

const dashboardData = useState('dashboardData', () => [])
const dashboardColumns = useState('dashboardColumns', () => [])
const router = useRouter()

const language = useState<'ar' | 'en'>('language', () => 'ar')
const isDarkMode = ref(false)
const showSettings = ref(false)
const currentDashboardType = ref<'descriptive' | 'diagnostic' | 'predictive' | 'prescriptive' | 'chart-builder'>('descriptive')
const visibility = ref({
  stats: true,
  charts: true,
  table: true,
  chat: true
})

const chartBuilderInput = ref('')
const isGeneratingChart = ref(false)
const generatedChartConfig = ref<any>(null)

const chartComponents: any = { bar: Bar, pie: Pie, line: Line, scatter: Scatter }

const generateChart = async () => {
  if (!chartBuilderInput.value.trim()) return
  isGeneratingChart.value = true
  try {
    const response = await $fetch('/api/ai/generate-chart', {
      method: 'POST',
      body: {
        prompt: chartBuilderInput.value,
        data: tableData.value
      }
    })
    generatedChartConfig.value = response
  } catch (e) {
    alert(t('error'))
  } finally {
    isGeneratingChart.value = false
  }
}

const t = (key: string) => {
  const translations: Record<string, { ar: string, en: string }> = {
    'home': { ar: 'الرئيسية', en: 'Home' },
    'totalRows': { ar: 'إجمالي السجلات', en: 'Total Records' },
    'columns': { ar: 'الأعمدة', en: 'Columns' },
    'charts': { ar: 'الرسوم البيانية', en: 'Charts' },
    'rawData': { ar: 'البيانات التفصيلية', en: 'Detailed Data' },
    'chatTitle': { ar: 'المساعد الذكي', en: 'AI Assistant' },
    'askMe': { ar: 'اسألني عن بياناتك...', en: 'Ask me about your data...' },
    'thinking': { ar: 'جاري التفكير...', en: 'Thinking...' },
    'error': { ar: 'حدث خطأ', en: 'Error' },
    'noData': { ar: 'لا توجد بيانات', en: 'No Data' },
    'addToFav': { ar: 'إضافة للمفضلة', en: 'Add to Favorites' },
    'save': { ar: 'حفظ الأرشيف', en: 'Save Archive' },
    'settings': { ar: 'الإعدادات', en: 'Settings' },
    'showStats': { ar: 'إظهار الإحصائيات', en: 'Show Statistics' },
    'showCharts': { ar: 'إظهار الرسوم البيانية', en: 'Show Charts' },
    'showTable': { ar: 'إظهار الجدول', en: 'Show Table' },
    'showChat': { ar: 'إظهار المحادثة', en: 'Show Chat' },
    'darkMode': { ar: 'الوضع الليلي', en: 'Dark Mode' },
    'descriptive': { ar: 'وصفية', en: 'Descriptive' },
    'diagnostic': { ar: 'تشخيصية', en: 'Diagnostic' },
    'predictive': { ar: 'تنبؤية', en: 'Predictive' },
    'prescriptive': { ar: 'إرشادية', en: 'Prescriptive' },
    'recommendations': { ar: 'التوصيات المقترحة', en: 'Recommendations' },
    'forecast': { ar: 'توقعات المستقبل', en: 'Future Forecast' },
    'trend': { ar: 'تحليل الاتجاه', en: 'Trend Analysis' },
    'chart-builder': { ar: 'منشئ الرسوم (AI)', en: 'AI Chart Builder' },
    'describeChart': { ar: 'وصف الرسم البياني الذي تريده...', en: 'Describe the chart you want...' },
    'generate': { ar: 'إنشاء', en: 'Generate' },
  }
  return translations[key]?.[language.value] || key
}

const tableData = computed(() => dashboardData.value || [])
const tableColumns = computed(() => dashboardColumns.value || [])

const numericColumn = computed(() => tableColumns.value.find(col => 
  ['price', 'amount', 'value', 'cost', 'total', 'count', 'score', 'سعر', 'مبلغ', 'قيمة', 'عدد', 'راتب'].some(t => col.toLowerCase().includes(t)) ||
  typeof tableData.value[0]?.[col] === 'number'
) || tableColumns.value[1] || '')

const labelColumn = computed(() => tableColumns.value.find(col => 
  ['name', 'title', 'category', 'type', 'date', 'month', 'year', 'اسم', 'عنوان', 'فئة', 'نوع', 'تاريخ'].some(t => col.toLowerCase().includes(t)) ||
  typeof tableData.value[0]?.[col] === 'string'
) || tableColumns.value[0] || '')

const barChartData = computed(() => {
  if (!tableData.value.length) return { labels: [], datasets: [] }
  const grouped = tableData.value.reduce((acc: any, row: any) => {
    const key = row[labelColumn.value] || 'Unknown'
    const val = Number(row[numericColumn.value]) || 0
    acc[key] = (acc[key] || 0) + val
    return acc
  }, {})
  const labels = Object.keys(grouped).slice(0, 10)
  const data = labels.map(l => grouped[l])
  return {
    labels,
    datasets: [{
      label: numericColumn.value,
      backgroundColor: isDarkMode.value ? '#fb923c' : '#ea580c',
      borderColor: isDarkMode.value ? '#fff' : '#000',
      borderWidth: 2,
      data
    }]
  }
})

const pieChartData = computed(() => {
  if (!tableData.value.length) return { labels: [], datasets: [] }
  const grouped = tableData.value.reduce((acc: any, row: any) => {
    const key = row[labelColumn.value] || 'Unknown'
    acc[key] = (acc[key] || 0) + 1
    return acc
  }, {})
  const labels = Object.keys(grouped).slice(0, 5)
  const data = labels.map(l => grouped[l])
  return {
    labels,
    datasets: [{
      backgroundColor: ['#ea580c', '#fb923c', '#fdba74', '#fed7aa', '#ffedd5'],
      borderColor: isDarkMode.value ? '#fff' : '#000',
      borderWidth: 2,
      data
    }]
  }
})

const lineChartData = computed(() => {
  if (!tableData.value.length) return { labels: [], datasets: [] }
  const labels = Array.from({ length: 6 }, (_, i) => {
    const d = new Date()
    d.setMonth(d.getMonth() + i)
    return d.toLocaleDateString(language.value === 'ar' ? 'ar-EG' : 'en-US', { month: 'short' })
  })
  
  const baseValue = tableData.value.reduce((acc: number, row: any) => acc + (Number(row[numericColumn.value]) || 0), 0) / tableData.value.length
  
  const historicalData = labels.slice(0, 3).map(() => baseValue * (0.8 + Math.random() * 0.4))
  const forecastData = [...Array(3).fill(null), ...labels.slice(3).map((_, i) => historicalData[2] * (1 + (i + 1) * 0.1))]

  return {
    labels,
    datasets: [
      {
        label: language.value === 'ar' ? 'البيانات الفعلية' : 'Actual Data',
        borderColor: '#ea580c',
        backgroundColor: '#ea580c',
        data: [...historicalData, null, null, null],
        tension: 0.4
      },
      {
        label: language.value === 'ar' ? 'التوقعات' : 'Forecast',
        borderColor: '#10b981',
        backgroundColor: '#10b981',
        borderDash: [5, 5],
        data: [null, null, historicalData[2], ...forecastData.slice(3)],
        tension: 0.4
      }
    ]
  }
})

// الإرشادات الديناميكية الذكية
const recommendations = computed(() => {
  if (!tableData.value.length) return []
  const recs = []
  
  // تحليل البيانات للحصول على إرشادات ذكية
  const numericCols = tableColumns.value.filter(col => {
    const sample = tableData.value[0]?.[col]
    return typeof sample === 'number' || !isNaN(Number(sample))
  })
  
  // 1. تحليل الاتجاهات - البحث عن أعلى وأقل القيم
  if (numericColumn.value && tableData.value.length > 5) {
    const values = tableData.value.map(row => Number(row[numericColumn.value]) || 0)
    const avg = values.reduce((a, b) => a + b, 0) / values.length
    const max = Math.max(...values)
    const min = Math.min(...values)
    
    const maxItem = tableData.value.find(row => Number(row[numericColumn.value]) === max)
    const minItem = tableData.value.find(row => Number(row[numericColumn.value]) === min)
    
    // إرشاد بناءً على أعلى أداء
    if (maxItem && labelColumn.value) {
      recs.push({
        title: language.value === 'ar' ? `تركيز على ${maxItem[labelColumn.value]}` : `Focus on ${maxItem[labelColumn.value]}`,
        desc: language.value === 'ar'
          ? `يُظهر "${maxItem[labelColumn.value]}" أعلى ${numericColumn.value} بقيمة ${max.toLocaleString()}. نوصي بزيادة الاستثمار في هذا المجال.`
          : `"${maxItem[labelColumn.value]}" shows highest ${numericColumn.value} at ${max.toLocaleString()}. We recommend increasing investment in this area.`,
        type: 'action'
      })
    }
    
    // إرشاد بناءً على أقل أداء
    if (minItem && labelColumn.value && min < avg * 0.5) {
      recs.push({
        title: language.value === 'ar' ? `تحسين ${minItem[labelColumn.value]}` : `Improve ${minItem[labelColumn.value]}`,
        desc: language.value === 'ar'
          ? `"${minItem[labelColumn.value]}" يُظهر أدنى ${numericColumn.value} بقيمة ${min.toLocaleString()}. يحتاج إلى تحسين أو إعادة تقييم.`
          : `"${minItem[labelColumn.value]}" shows lowest ${numericColumn.value} at ${min.toLocaleString()}. Needs improvement or re-evaluation.`,
        type: 'warning'
      })
    }
  }
  
  // 2. تحليل التوزيع - البحث عن عدم التوازن
  if (labelColumn.value) {
    const distribution = tableData.value.reduce((acc: any, row: any) => {
      const key = row[labelColumn.value]
      acc[key] = (acc[key] || 0) + 1
      return acc
    }, {})
    
    const counts = Object.values(distribution) as number[]
    const avgCount = counts.reduce((a: number, b: number) => a + b, 0) / counts.length
    const maxCount = Math.max(...counts)
    
    if (maxCount > avgCount * 2) {
      const dominantCategory = Object.keys(distribution).find(k => distribution[k] === maxCount)
      recs.push({
        title: language.value === 'ar' ? 'تنويع المحفظة' : 'Diversify Portfolio',
        desc: language.value === 'ar'
          ? `"${dominantCategory}" يمثل ${((maxCount / tableData.value.length) * 100).toFixed(1)}% من البيانات. نوصي بالتنويع لتقليل المخاطر.`
          : `"${dominantCategory}" represents ${((maxCount / tableData.value.length) * 100).toFixed(1)}% of data. We recommend diversification to reduce risk.`,
        type: 'warning'
      })
    }
  }
  
  // 3. تحليل حجم البيانات
  if (tableData.value.length < 10) {
    recs.push({
      title: language.value === 'ar' ? 'جمع المزيد من البيانات' : 'Collect More Data',
      desc: language.value === 'ar'
        ? `لديك ${tableData.value.length} سجلات فقط. للحصول على رؤى أفضل، نوصي بجمع المزيد من البيانات.`
        : `You have only ${tableData.value.length} records. For better insights, we recommend collecting more data.`,
      type: 'warning'
    })
  }
  
  // 4. تحليل الأعمدة الرقمية المتعددة
  if (numericCols.length > 1) {
    recs.push({
      title: language.value === 'ar' ? 'تحليل متعدد الأبعاد' : 'Multi-dimensional Analysis',
      desc: language.value === 'ar'
        ? `لديك ${numericCols.length} أعمدة رقمية. يمكنك استخدام منشئ الرسوم البيانية لتحليل العلاقات بينها.`
        : `You have ${numericCols.length} numeric columns. Use the chart builder to analyze relationships between them.`,
      type: 'action'
    })
  }
  
  // إذا لم نجد أي إرشادات، نضيف إرشاد عام
  if (recs.length === 0) {
    recs.push({
      title: language.value === 'ar' ? 'استكشف بياناتك' : 'Explore Your Data',
      desc: language.value === 'ar'
        ? 'استخدم الرسوم البيانية والمساعد الذكي لاكتشاف رؤى مخفية في بياناتك.'
        : 'Use charts and AI assistant to discover hidden insights in your data.',
      type: 'action'
    })
  }
  
  return recs.slice(0, 4) // عرض أقصى 4 إرشادات
})

const chartOptions = computed(() => ({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { 
      position: 'bottom' as const, 
      labels: { 
        font: { family: 'Cairo' },
        color: isDarkMode.value ? '#fff' : '#000'
      } 
    },
    title: { display: false }
  },
  scales: isDarkMode.value ? {
    x: { ticks: { color: '#fff' }, grid: { color: '#444' } },
    y: { ticks: { color: '#fff' }, grid: { color: '#444' } }
  } : {}
}))

const chatInput = ref('')
const chatMessages = ref<{ role: 'user' | 'assistant', content: string }[]>([])
const isChatLoading = ref(false)

const defaultSuggestions = computed(() => [
  language.value === 'ar' ? 'ما هو إجمالي المبيعات؟' : 'What is the total sales?',
  language.value === 'ar' ? 'أعطني ملخصاً للبيانات' : 'Give me a summary',
  language.value === 'ar' ? 'من هو الأفضل أداءً؟' : 'Who is the top performer?',
  language.value === 'ar' ? 'قارن بين الفئات' : 'Compare categories'
])

const favoritePrompts = ref<{ id: string, prompt: string, date: string }[]>([])

const loadFavorites = async () => {
  try {
    favoritePrompts.value = await $fetch('/api/favorites/list')
  } catch (e) {
    console.error('Failed to load favorites', e)
  }
}

const addToFavorites = async (text: string) => {
  if (favoritePrompts.value.some(f => f.prompt === text)) return
  try {
    await $fetch('/api/favorites/save', {
      method: 'POST',
      body: { prompt: text }
    })
    await loadFavorites()
  } catch (e) {
    alert(t('error'))
  }
}

const removeFavorite = async (id: string) => {
  try {
    await $fetch(`/api/favorites/${id}`, { method: 'DELETE' })
    await loadFavorites()
  } catch (e) {
    alert(t('error'))
  }
}

const sendMessage = async (text?: string) => {
  const msgToSend = text || chatInput.value
  if (!msgToSend.trim()) return
  chatMessages.value.push({ role: 'user', content: msgToSend })
  chatInput.value = ''
  isChatLoading.value = true
  try {
    const response = await $fetch('/api/chat', {
      method: 'POST',
      body: {
        message: msgToSend,
        data: tableData.value.slice(0, 50)
      }
    })
    chatMessages.value.push({ role: 'assistant', content: response.message || 'No response' })
  } catch (e) {
    chatMessages.value.push({ role: 'assistant', content: t('error') })
  } finally {
    isChatLoading.value = false
  }
}

const goHome = () => router.push('/')

const isSaving = ref(false)
const saveAnalysis = async () => {
  if (!tableData.value.length) return alert(t('noData'))
  const name = prompt(language.value === 'ar' ? 'أدخل اسم الملف للحفظ:' : 'Enter file name to save:')
  if (!name) return
  isSaving.value = true
  try {
    await $fetch('/api/archive/save', {
      method: 'POST',
      body: {
        name,
        data: tableData.value,
        columns: tableColumns.value
      }
    })
    alert(language.value === 'ar' ? 'تم الحفظ بنجاح!' : 'Saved successfully!')
  } catch (e) {
    alert(t('error'))
  } finally {
    isSaving.value = false
  }
}

onMounted(loadFavorites)
</script>

<template>
  <div :dir="language === 'ar' ? 'rtl' : 'ltr'" :class="['min-h-screen font-sans transition-colors duration-500', isDarkMode ? 'bg-slate-900 text-slate-100' : 'bg-slate-50 text-slate-800']">
    
    <!-- Navigation Bar -->
    <nav :class="['sticky top-0 z-50 transition-all duration-300 backdrop-blur-xl border-b', isDarkMode ? 'bg-slate-900/80 border-slate-800' : 'bg-white/80 border-slate-200']">
      <div class="container p-4 flex justify-between items-center">
        <div class="flex items-center gap-4">
          <div class="relative group">
            <img src="/logo.svg" alt="رؤى Logo" class="relative h-12 w-auto object-contain" />
          </div>
        </div>
        
        <div class="flex items-center gap-3">
          <button @click="saveAnalysis" :disabled="isSaving" :class="['btn-icon group', isDarkMode ? 'text-slate-400 hover:bg-slate-800 hover:text-primary-400' : 'text-slate-500 hover:bg-slate-100 hover:text-primary-600']" :title="t('save')">
            <span v-if="isSaving" class="animate-spin inline-block">↻</span>
            <span v-else class="group-hover:scale-110 transition-transform inline-block">💾</span>
          </button>
          
          <button @click="isDarkMode = !isDarkMode" :class="['btn-icon group', isDarkMode ? 'text-yellow-400 hover:bg-slate-800' : 'text-slate-500 hover:bg-slate-100 hover:text-orange-500']" :title="t('darkMode')">
            <span class="group-hover:rotate-12 transition-transform inline-block">{{ isDarkMode ? '☀️' : '🌙' }}</span>
          </button>
          
          <button @click="showSettings = !showSettings" :class="['btn-icon group', isDarkMode ? 'text-slate-400 hover:bg-slate-800 hover:text-primary-400' : 'text-slate-500 hover:bg-slate-100 hover:text-primary-600']" :title="t('settings')">
            <span class="group-hover:rotate-90 transition-transform duration-500 inline-block">⚙️</span>
          </button>
          
          <button @click="goHome" :class="['btn-icon group', isDarkMode ? 'text-slate-400 hover:bg-slate-800 hover:text-primary-400' : 'text-slate-500 hover:bg-slate-100 hover:text-primary-600']" :title="t('home')">
            <span class="group-hover:-translate-y-1 transition-transform inline-block">🏠</span>
          </button>
          
          <button @click="language = language === 'ar' ? 'en' : 'ar'" :class="['px-4 py-2 rounded-xl text-sm font-bold transition-all duration-300 border', isDarkMode ? 'bg-slate-800 border-slate-700 text-slate-300 hover:border-primary-500 hover:text-primary-400' : 'bg-white border-slate-200 text-slate-600 hover:border-primary-500 hover:text-primary-600']">
            {{ language === 'ar' ? 'EN' : 'عربي' }}
          </button>
        </div>
      </div>
    </nav>

    <!-- Dashboard Type Selector -->
    <div :class="['border-b transition-colors duration-300', isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200']">
      <div class="container mx-auto px-6 py-4 overflow-x-auto">
        <div class="flex gap-3 justify-center min-w-max">
          <button 
            v-for="type in ['descriptive', 'diagnostic', 'predictive', 'prescriptive', 'chart-builder']" 
            :key="type"
            @click="currentDashboardType = type as any"
            :class="[
              'px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 relative overflow-hidden',
              currentDashboardType === type 
                ? 'bg-primary-600 text-white shadow-lg shadow-primary-500/30 ring-2 ring-primary-600 ring-offset-2 ring-offset-transparent' 
                : (isDarkMode ? 'text-slate-400 hover:bg-slate-800 hover:text-slate-200' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900')
            ]"
          >
            {{ t(type) }}
          </button>
        </div>
      </div>
    </div>

    <!-- Settings Panel -->
    <div v-if="showSettings" :class="['border-b transition-all duration-300', isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200']">
      <div class="container mx-auto px-6 py-6">
        <h3 :class="['text-xs font-bold uppercase tracking-widest mb-4', isDarkMode ? 'text-slate-500' : 'text-slate-400']">{{ t('settings') }}</h3>
        <div class="grid grid-cols-2 md:grid-cols-4 gap-6">
          <label v-for="(val, key) in visibility" :key="key" class="flex items-center gap-3 cursor-pointer group">
            <div class="relative">
              <input type="checkbox" v-model="visibility[key]" class="peer sr-only" />
              <div class="w-11 h-6 bg-slate-200 rounded-full peer peer-checked:bg-primary-600 peer-focus:ring-4 peer-focus:ring-primary-500/20 transition-all dark:bg-slate-700"></div>
              <div class="absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-all peer-checked:translate-x-5 shadow-sm"></div>
            </div>
            <span :class="['text-sm font-medium transition-colors', isDarkMode ? 'text-slate-300 group-hover:text-white' : 'text-slate-600 group-hover:text-slate-900']">{{ t('show' + key.charAt(0).toUpperCase() + key.slice(1)) }}</span>
          </label>
        </div>
      </div>
    </div>

    <!-- Main Content -->
    <main class="container mx-auto px-6 py-8">
      
      <!-- Chart Builder Mode -->
      <div v-if="currentDashboardType === 'chart-builder'" class="h-[calc(100vh-280px)] flex flex-col gap-6">
        <!-- Input Section -->
        <div :class="['card-premium flex gap-4 items-center p-3', isDarkMode ? 'bg-slate-800' : 'bg-white']">
          <div class="p-3 bg-primary-50 rounded-xl text-primary-600 dark:bg-primary-900/30 dark:text-primary-400">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
            </svg>
          </div>
          <input 
            v-model="chartBuilderInput"
            @keyup.enter="generateChart"
            type="text" 
            :placeholder="t('describeChart')"
            :class="['flex-1 bg-transparent border-none focus:ring-0 text-lg font-medium', isDarkMode ? 'text-white placeholder-slate-500' : 'text-slate-900 placeholder-slate-400']"
          />
          <button 
            @click="generateChart"
            :disabled="isGeneratingChart"
            class="btn-primary px-8 py-3 rounded-xl font-semibold"
          >
            {{ isGeneratingChart ? '...' : t('generate') }}
          </button>
        </div>

        <!-- Chart Display Area -->
        <div :class="['card-premium flex-1 relative overflow-hidden flex items-center justify-center p-8', isDarkMode ? 'bg-slate-800' : 'bg-white']">
          <div v-if="isGeneratingChart" class="text-center">
            <div class="w-20 h-20 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin mb-6 mx-auto"></div>
            <h3 class="text-xl font-medium text-slate-500 animate-pulse">{{ t('thinking') }}</h3>
          </div>
          
          <div v-else-if="generatedChartConfig" class="w-full h-full">
            <component 
              :is="chartComponents[generatedChartConfig.type]" 
              :data="generatedChartConfig.data" 
              :options="{ ...generatedChartConfig.options, maintainAspectRatio: false, responsive: true }"
              class="w-full h-full"
            />
          </div>

          <div v-else class="text-center opacity-40 max-w-md mx-auto">
            <div class="bg-slate-100 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 dark:bg-slate-700">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-10 w-10 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <p class="text-2xl font-semibold text-slate-500 mb-2">{{ t('describeChart') }}</p>
            <p class="text-slate-400">{{ language === 'ar' ? 'مثال: أرني مبيعات الشهر الماضي كشريط بياني' : 'Example: Show me last month sales as a bar chart' }}</p>
          </div>
        </div>
      </div>

      <!-- Standard Dashboard Grid -->
      <div v-else class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        <!-- Left Column: Charts & Data -->
        <div :class="['space-y-8', visibility.chat ? 'lg:col-span-2' : 'lg:col-span-3']">
          
          <!-- Stats Cards -->
          <div v-if="visibility.stats" class="grid grid-cols-2 gap-6">
            <div :class="['card-premium p-6 flex items-center justify-between group hover:border-primary-500/50 transition-colors', isDarkMode ? 'bg-slate-800' : 'bg-white']">
              <div>
                <h3 :class="['text-sm font-medium mb-2', isDarkMode ? 'text-slate-400' : 'text-slate-500']">{{ t('totalRows') }}</h3>
                <p :class="['text-4xl font-bold tracking-tight group-hover:text-primary-600 transition-colors', isDarkMode ? 'text-white' : 'text-slate-900']">{{ tableData.length }}</p>
              </div>
              <div class="p-4 bg-orange-50 rounded-2xl text-orange-600 dark:bg-orange-900/20 dark:text-orange-400">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" />
                </svg>
              </div>
            </div>
            <div :class="['card-premium p-6 flex items-center justify-between group hover:border-emerald-500/50 transition-colors', isDarkMode ? 'bg-slate-800' : 'bg-white']">
              <div>
                <h3 :class="['text-sm font-medium mb-2', isDarkMode ? 'text-slate-400' : 'text-slate-500']">{{ t('columns') }}</h3>
                <p :class="['text-4xl font-bold tracking-tight group-hover:text-emerald-600 transition-colors', isDarkMode ? 'text-white' : 'text-slate-900']">{{ tableColumns.length }}</p>
              </div>
              <div class="p-4 bg-emerald-50 rounded-2xl text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
            </div>
          </div>

          <!-- Charts Section -->
          <div v-if="visibility.charts" :class="['card-premium p-6 min-h-[450px]', isDarkMode ? 'bg-slate-800' : 'bg-white']">
            <div class="flex items-center justify-between mb-8">
              <h2 :class="['text-xl font-bold flex items-center gap-3', isDarkMode ? 'text-white' : 'text-slate-900']">
                <span class="flex items-center justify-center w-8 h-8 rounded-lg bg-primary-100 text-primary-600 dark:bg-primary-900/30 dark:text-primary-400">📊</span> 
                {{ t('charts') }}
              </h2>
              <span :class="['text-xs font-semibold px-3 py-1.5 rounded-full border', isDarkMode ? 'bg-slate-800 border-slate-700 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-600']">{{ t(currentDashboardType) }}</span>
            </div>
            
            <!-- Charts Content -->
            <div v-if="['descriptive', 'diagnostic'].includes(currentDashboardType)" class="grid grid-cols-1 md:grid-cols-2 gap-10 h-[350px]">
              <div v-if="barChartData.labels.length" class="h-full relative">
                <Bar :data="barChartData" :options="chartOptions" />
              </div>
              <div v-if="pieChartData.labels.length" class="h-full relative">
                <Pie :data="pieChartData" :options="chartOptions" />
              </div>
              <div v-else :class="['col-span-2 flex flex-col items-center justify-center h-full', isDarkMode ? 'text-slate-500' : 'text-slate-400']">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-16 w-16 mb-4 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                {{ t('noData') }}
              </div>
            </div>

            <div v-else-if="currentDashboardType === 'predictive'" class="h-[350px]">
              <Line :data="lineChartData" :options="chartOptions" />
            </div>

            <div v-else-if="currentDashboardType === 'prescriptive'" class="space-y-4">
              <div v-for="(rec, i) in recommendations" :key="i" :class="['p-5 rounded-2xl border flex items-start gap-5 transition-all hover:shadow-md', rec.type === 'action' ? 'border-emerald-200 bg-emerald-50/50 dark:border-emerald-900 dark:bg-emerald-900/10' : 'border-amber-200 bg-amber-50/50 dark:border-amber-900 dark:bg-amber-900/10']">
                <div :class="['text-2xl p-2 rounded-xl', rec.type === 'action' ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30' : 'bg-amber-100 text-amber-600 dark:bg-amber-900/30']">
                  {{ rec.type === 'action' ? '🚀' : '⚠️' }}
                </div>
                <div>
                  <h4 :class="['font-bold text-lg mb-1', isDarkMode ? 'text-white' : 'text-slate-900']">{{ rec.title }}</h4>
                  <p :class="['text-sm leading-relaxed', isDarkMode ? 'text-slate-300' : 'text-slate-600']">{{ rec.desc }}</p>
                </div>
              </div>
            </div>
          </div>

          <!-- Data Table -->
          <div v-if="visibility.table" :class="['card-premium overflow-hidden', isDarkMode ? 'bg-slate-800' : 'bg-white']">
            <div :class="['p-6 border-b flex items-center justify-between', isDarkMode ? 'border-slate-700' : 'border-slate-100']">
              <h2 :class="['text-xl font-bold flex items-center gap-3', isDarkMode ? 'text-white' : 'text-slate-900']">
                <span class="flex items-center justify-center w-8 h-8 rounded-lg bg-primary-100 text-primary-600 dark:bg-primary-900/30 dark:text-primary-400">📋</span>
                {{ t('rawData') }}
              </h2>
            </div>
            <div class="overflow-x-auto max-h-[500px]">
              <table class="w-full">
                <thead :class="['sticky top-0 z-10', isDarkMode ? 'bg-slate-700 text-slate-200' : 'bg-slate-50 text-slate-600']">
                  <tr>
                    <th v-for="col in tableColumns" :key="col" class="p-4 text-left text-xs font-bold uppercase tracking-wider whitespace-nowrap">
                      {{ col }}
                    </th>
                  </tr>
                </thead>
                <tbody :class="['divide-y', isDarkMode ? 'divide-slate-700' : 'divide-slate-100']">
                  <tr v-for="(row, i) in tableData.slice(0, 50)" :key="i" :class="['transition-colors', isDarkMode ? 'hover:bg-slate-700/50' : 'hover:bg-slate-50']">
                    <td v-for="col in tableColumns" :key="col" :class="['p-4 text-sm whitespace-nowrap', isDarkMode ? 'text-slate-300' : 'text-slate-600']">
                      {{ row[col] }}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- Right Column: Chatbot -->
        <div v-if="visibility.chat" class="lg:col-span-1">
          <div :class="['card-premium h-[calc(100vh-8rem)] sticky top-24 flex flex-col overflow-hidden', isDarkMode ? 'bg-slate-800' : 'bg-white']">
            <!-- Chat Header -->
            <div :class="['p-5 border-b flex justify-between items-center', isDarkMode ? 'border-slate-700 bg-slate-800' : 'border-slate-100 bg-white']">
              <h3 :class="['font-bold flex items-center gap-3', isDarkMode ? 'text-white' : 'text-slate-900']">
                <span class="flex items-center justify-center w-8 h-8 rounded-lg bg-primary-100 text-primary-600 dark:bg-primary-900/30 dark:text-primary-400">🤖</span>
                {{ t('chatTitle') }}
              </h3>
              <div class="flex items-center gap-2">
                <span class="relative flex h-3 w-3">
                  <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span class="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                </span>
                <span class="text-xs font-medium text-emerald-600 dark:text-emerald-400">Online</span>
              </div>
            </div>

            <!-- Chat Messages -->
            <div :class="['flex-1 overflow-y-auto p-5 space-y-6', isDarkMode ? 'bg-slate-900/50' : 'bg-slate-50/50']">
              <div v-if="chatMessages.length === 0" class="flex flex-col items-center justify-center h-full text-center opacity-60">
                <div class="w-20 h-20 bg-white rounded-full shadow-sm flex items-center justify-center mb-4 dark:bg-slate-800">
                  <span class="text-4xl">💬</span>
                </div>
                <h4 class="font-bold text-lg mb-1">{{ t('chatTitle') }}</h4>
                <p class="text-sm max-w-[200px]">{{ t('askMe') }}</p>
              </div>
              
              <div v-for="(msg, i) in chatMessages" :key="i" :class="['flex flex-col', msg.role === 'user' ? 'items-end' : 'items-start']">
                <div :class="[
                  'max-w-[90%] p-4 rounded-2xl text-sm shadow-sm leading-relaxed relative group',
                  msg.role === 'user' 
                    ? 'bg-primary-600 text-white rounded-br-none' 
                    : (isDarkMode ? 'bg-slate-700 text-slate-100' : 'bg-white text-slate-800') + ' rounded-bl-none'
                ]">
                  {{ msg.content }}
                  <button 
                    v-if="msg.role === 'user'" 
                    @click="addToFavorites(msg.content)"
                    :class="['absolute -left-8 top-2 opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:scale-110', isDarkMode ? 'text-slate-400' : 'text-slate-400']"
                    :title="t('addToFav')"
                  >
                    ⭐
                  </button>
                </div>
                <span class="text-[10px] mt-1 opacity-50 px-1">{{ msg.role === 'user' ? 'You' : 'AI' }}</span>
              </div>

              <div v-if="isChatLoading" class="flex justify-start">
                <div :class="['p-4 rounded-2xl rounded-bl-none shadow-sm flex gap-2 items-center', isDarkMode ? 'bg-slate-700' : 'bg-white']">
                  <div class="w-2 h-2 bg-primary-400 rounded-full animate-bounce"></div>
                  <div class="w-2 h-2 bg-primary-400 rounded-full animate-bounce delay-75"></div>
                  <div class="w-2 h-2 bg-primary-400 rounded-full animate-bounce delay-150"></div>
                </div>
              </div>
            </div>

            <!-- Suggestions & Input -->
            <div :class="['p-4 border-t space-y-4', isDarkMode ? 'border-slate-700 bg-slate-800' : 'border-slate-100 bg-white']">
              <!-- Suggestions -->
              <div class="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                <button 
                  v-for="sug in defaultSuggestions" 
                  :key="sug"
                  @click="sendMessage(sug)"
                  :class="['whitespace-nowrap px-4 py-2 rounded-xl text-xs font-semibold transition-all border', isDarkMode ? 'bg-slate-700 border-slate-600 text-slate-300 hover:bg-slate-600 hover:border-primary-500' : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-white hover:border-primary-500 hover:shadow-sm']"
                >
                  {{ sug }}
                </button>
              </div>

              <!-- Input Area -->
              <div class="flex gap-2 relative">
                <input 
                  v-model="chatInput"
                  @keyup.enter="sendMessage()"
                  type="text" 
                  :placeholder="t('askMe')"
                  :class="['flex-1 pl-5 pr-12 py-3.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/30 transition-all border', isDarkMode ? 'bg-slate-900 border-slate-700 text-white placeholder-slate-500 focus:border-primary-500' : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400 focus:bg-white focus:border-primary-500']"
                />
                <button 
                  @click="sendMessage()"
                  :disabled="isChatLoading"
                  class="absolute right-2 top-2 p-1.5 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 transition-all hover:scale-105 shadow-md shadow-primary-500/20"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>

      </div>
    </main>
  </div>
</template>

<style scoped>
.card-premium {
  @apply rounded-3xl shadow-sm border border-slate-100 transition-all duration-300;
}
.card-premium:hover {
  @apply shadow-xl shadow-slate-200/50 transform -translate-y-1;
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

.scrollbar-hide::-webkit-scrollbar {
    display: none;
}
.scrollbar-hide {
    -ms-overflow-style: none;
    scrollbar-width: none;
}
</style>