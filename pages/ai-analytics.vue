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
import { Bar, Pie } from 'vue-chartjs'

// Register ChartJS components
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement, PointElement, LineElement)

// --- State ---
const dashboardData = useState('dashboardData', () => [])
const dashboardColumns = useState('dashboardColumns', () => [])
const router = useRouter()

// --- Language ---
const language = useState<'ar' | 'en'>('language', () => 'ar')
const t = (key: string) => {
  const translations: Record<string, { ar: string, en: string }> = {
    'dashboard': { ar: 'لوحة التحليلات الذكية', en: 'AI Analytics Dashboard' },
    'home': { ar: 'الرئيسية', en: 'Home' },
    'totalRows': { ar: 'إجمالي السجلات', en: 'Total Records' },
    'columns': { ar: 'الأعمدة', en: 'Columns' },
    'charts': { ar: 'الرسوم البيانية', en: 'Charts' },
    'rawData': { ar: 'البيانات التفصيلية', en: 'Detailed Data' },
    'chatTitle': { ar: 'المساعد الذكي', en: 'AI Assistant' },
    'askMe': { ar: 'اسألني عن بياناتك...', en: 'Ask me about your data...' },
    'send': { ar: 'إرسال', en: 'Send' },
    'thinking': { ar: 'جاري التفكير...', en: 'Thinking...' },
    'error': { ar: 'حدث خطأ', en: 'Error' },
    'noData': { ar: 'لا توجد بيانات', en: 'No Data' },
    'suggestions': { ar: 'مقترحات', en: 'Suggestions' },
    'favorites': { ar: 'المفضلة', en: 'Favorites' },
    'addToFav': { ar: 'إضافة للمفضلة', en: 'Add to Favorites' },
    'delete': { ar: 'حذف', en: 'Delete' },
  }
  return translations[key]?.[language.value] || key
}

// --- Data Processing for Charts ---
const tableData = computed(() => dashboardData.value || [])
const tableColumns = computed(() => dashboardColumns.value || [])

// Helper to find numeric and label columns
const numericColumn = computed(() => tableColumns.value.find(col => 
  ['price', 'amount', 'value', 'cost', 'total', 'count', 'score', 'سعر', 'مبلغ', 'قيمة', 'عدد', 'راتب'].some(t => col.toLowerCase().includes(t)) ||
  typeof tableData.value[0]?.[col] === 'number'
) || tableColumns.value[1] || '')

const labelColumn = computed(() => tableColumns.value.find(col => 
  ['name', 'title', 'category', 'type', 'date', 'month', 'year', 'اسم', 'عنوان', 'فئة', 'نوع', 'تاريخ'].some(t => col.toLowerCase().includes(t)) ||
  typeof tableData.value[0]?.[col] === 'string'
) || tableColumns.value[0] || '')

// Chart Data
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
      backgroundColor: '#ea580c', // Dark Orange
      borderColor: '#000',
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
      backgroundColor: ['#ea580c', '#f97316', '#fb923c', '#fdba74', '#ffedd5'], // Orange shades
      borderColor: '#000',
      borderWidth: 2,
      data
    }]
  }
})

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { position: 'bottom' as const, labels: { font: { family: 'Cairo' } } },
    title: { display: false }
  }
}

// --- Chatbot Logic ---
const chatInput = ref('')
const chatMessages = ref<{ role: 'user' | 'assistant', content: string }[]>([])
const isChatLoading = ref(false)

// Suggestions
const defaultSuggestions = computed(() => [
  language.value === 'ar' ? 'ما هو إجمالي المبيعات؟' : 'What is the total sales?',
  language.value === 'ar' ? 'أعطني ملخصاً للبيانات' : 'Give me a summary',
  language.value === 'ar' ? 'من هو الأفضل أداءً؟' : 'Who is the top performer?',
  language.value === 'ar' ? 'قارن بين الفئات' : 'Compare categories'
])

// Favorites
const favoritePrompts = ref<string[]>([])

const addToFavorites = (text: string) => {
  if (!favoritePrompts.value.includes(text)) {
    favoritePrompts.value.push(text)
  }
}

const removeFavorite = (index: number) => {
  favoritePrompts.value.splice(index, 1)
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

// --- Navigation ---
const goHome = () => router.push('/')
</script>

<template>
  <div :dir="language === 'ar' ? 'rtl' : 'ltr'" class="min-h-screen bg-orange-50 font-sans text-gray-800">
    
    <!-- Navigation Bar (Dark Orange & Cartoon) -->
    <nav class="bg-orange-600 border-b-4 border-black p-4 shadow-lg sticky top-0 z-50">
      <div class="container mx-auto flex justify-between items-center">
        <div class="flex items-center gap-4">
          <div class="bg-white p-2 rounded-lg border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <span class="text-2xl">🚀</span>
          </div>
          <h1 class="text-2xl font-black text-white tracking-wider uppercase drop-shadow-md">
            {{ t('dashboard') }}
          </h1>
        </div>
        
        <div class="flex gap-3">
          <button @click="goHome" class="btn-cartoon bg-white text-black hover:bg-gray-100">
            🏠 {{ t('home') }}
          </button>
          <button @click="language = language === 'ar' ? 'en' : 'ar'" class="btn-cartoon bg-yellow-400 text-black hover:bg-yellow-300">
            🌐 {{ language === 'ar' ? 'English' : 'العربية' }}
          </button>
        </div>
      </div>
    </nav>

    <div class="container mx-auto p-6 grid grid-cols-1 lg:grid-cols-3 gap-8">
      
      <!-- Left Column: Charts & Data -->
      <div class="lg:col-span-2 space-y-8">
        
        <!-- Stats Cards -->
        <div class="grid grid-cols-2 gap-6">
          <div class="card-cartoon bg-blue-100">
            <h3 class="font-bold text-lg mb-2">{{ t('totalRows') }}</h3>
            <p class="text-4xl font-black text-blue-600">{{ tableData.length }}</p>
          </div>
          <div class="card-cartoon bg-green-100">
            <h3 class="font-bold text-lg mb-2">{{ t('columns') }}</h3>
            <p class="text-4xl font-black text-green-600">{{ tableColumns.length }}</p>
          </div>
        </div>

        <!-- Charts Section -->
        <div class="card-cartoon bg-white min-h-[400px]">
          <h2 class="text-xl font-black mb-6 flex items-center gap-2">
            <span>📈</span> {{ t('charts') }}
          </h2>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-8 h-[300px]">
            <div v-if="barChartData.labels.length" class="h-full">
              <Bar :data="barChartData" :options="chartOptions" />
            </div>
            <div v-if="pieChartData.labels.length" class="h-full">
              <Pie :data="pieChartData" :options="chartOptions" />
            </div>
            <div v-else class="col-span-2 flex items-center justify-center text-gray-400">
              {{ t('noData') }}
            </div>
          </div>
        </div>

        <!-- Data Table -->
        <div class="card-cartoon bg-white overflow-hidden">
          <h2 class="text-xl font-black mb-4 p-4 border-b-2 border-black bg-gray-50">
            📋 {{ t('rawData') }}
          </h2>
          <div class="overflow-x-auto max-h-96 p-4">
            <table class="w-full border-collapse border-2 border-black">
              <thead class="bg-orange-600 text-white">
                <tr>
                  <th v-for="col in tableColumns" :key="col" class="p-3 border-2 border-black text-left whitespace-nowrap">
                    {{ col }}
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(row, i) in tableData.slice(0, 20)" :key="i" class="hover:bg-orange-50 transition-colors">
                  <td v-for="col in tableColumns" :key="col" class="p-3 border-2 border-black text-sm">
                    {{ row[col] }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Right Column: Chatbot -->
      <div class="lg:col-span-1">
        <div class="card-cartoon bg-white h-[calc(100vh-8rem)] sticky top-24 flex flex-col">
          <!-- Chat Header -->
          <div class="p-4 bg-orange-600 text-white border-b-2 border-black flex justify-between items-center">
            <h3 class="font-black text-lg flex items-center gap-2">
              <span>🤖</span> {{ t('chatTitle') }}
            </h3>
            <div class="w-3 h-3 rounded-full bg-green-400 border border-black animate-pulse"></div>
          </div>

          <!-- Chat Messages -->
          <div class="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
            <div v-if="chatMessages.length === 0" class="text-center text-gray-400 mt-10">
              <div class="text-6xl mb-4">💬</div>
              <p>{{ t('askMe') }}</p>
            </div>
            
            <div v-for="(msg, i) in chatMessages" :key="i" :class="['flex', msg.role === 'user' ? 'justify-end' : 'justify-start']">
              <div :class="[
                'max-w-[85%] p-3 rounded-xl border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,0.2)]',
                msg.role === 'user' ? 'bg-blue-100 text-blue-900 rounded-br-none' : 'bg-white text-gray-800 rounded-bl-none'
              ]">
                <p class="text-sm font-bold mb-1 opacity-50 text-xs uppercase">{{ msg.role === 'user' ? 'You' : 'AI' }}</p>
                {{ msg.content }}
                <!-- Add to Fav Button for User Messages -->
                <button 
                  v-if="msg.role === 'user'" 
                  @click="addToFavorites(msg.content)"
                  class="block mt-2 text-xs text-blue-500 hover:text-blue-700 font-bold"
                >
                  ⭐ {{ t('addToFav') }}
                </button>
              </div>
            </div>

            <div v-if="isChatLoading" class="flex justify-start">
              <div class="bg-gray-200 p-3 rounded-xl rounded-bl-none border-2 border-black animate-pulse">
                {{ t('thinking') }}
              </div>
            </div>
          </div>

          <!-- Suggestions & Favorites Area -->
          <div class="p-2 bg-gray-100 border-t-2 border-black space-y-2">
            <!-- Suggestions -->
            <div class="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
              <button 
                v-for="sug in defaultSuggestions" 
                :key="sug"
                @click="sendMessage(sug)"
                class="whitespace-nowrap px-3 py-1 bg-white border-2 border-black rounded-full text-xs font-bold hover:bg-orange-100 transition-colors"
              >
                💡 {{ sug }}
              </button>
            </div>
            
            <!-- Favorites List -->
            <div v-if="favoritePrompts.length" class="flex gap-2 overflow-x-auto pb-2 scrollbar-hide border-t border-gray-300 pt-2">
              <div 
                v-for="(fav, i) in favoritePrompts" 
                :key="i"
                class="flex items-center gap-1 px-3 py-1 bg-yellow-100 border-2 border-black rounded-full text-xs font-bold"
              >
                <span @click="sendMessage(fav)" class="cursor-pointer truncate max-w-[100px]">{{ fav }}</span>
                <button @click="removeFavorite(i)" class="text-red-500 hover:text-red-700 ml-1">×</button>
              </div>
            </div>
          </div>

          <!-- Chat Input -->
          <div class="p-4 border-t-2 border-black bg-white">
            <div class="flex gap-2">
              <input 
                v-model="chatInput"
                @keyup.enter="sendMessage()"
                type="text" 
                :placeholder="t('askMe')"
                class="flex-1 p-3 rounded-xl border-2 border-black focus:outline-none focus:shadow-[4px_4px_0px_0px_#ea580c] transition-all"
              />
              <button 
                @click="sendMessage()"
                :disabled="isChatLoading"
                class="btn-cartoon bg-orange-600 text-white px-4 py-2 disabled:opacity-50 disabled:shadow-none disabled:translate-x-0 disabled:translate-y-0"
              >
                ➤
              </button>
            </div>
          </div>
        </div>
      </div>

    </div>
  </div>
</template>

<style scoped>
.btn-cartoon {
  @apply font-bold border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-1 hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] active:translate-y-0 active:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all rounded-xl px-4 py-2;
}

.card-cartoon {
  @apply border-4 border-black rounded-2xl shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] p-6 transition-all hover:shadow-[10px_10px_0px_0px_rgba(0,0,0,1)];
}

/* Hide Scrollbar for suggestions */
.scrollbar-hide::-webkit-scrollbar {
    display: none;
}
.scrollbar-hide {
    -ms-overflow-style: none;
    scrollbar-width: none;
}

/* Custom Scrollbar for chat */
::-webkit-scrollbar {
  width: 10px;
  height: 10px;
}
::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-left: 2px solid black;
}
::-webkit-scrollbar-thumb {
  background: #ea580c;
  border: 2px solid black;
  border-radius: 5px;
}
::-webkit-scrollbar-thumb:hover {
  background: #c2410c;
}
</style>
