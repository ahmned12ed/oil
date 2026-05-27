<script setup lang="ts">
const router = useRouter()
const archives = ref([])
const isLoading = ref(true)

// --- Language Logic ---
const language = useState<'ar' | 'en'>('language', () => 'ar')
const t = (key: string) => {
  const translations: Record<string, { ar: string, en: string }> = {
    'archiveTitle': { ar: 'أرشيف التحليلات', en: 'Analysis Archive' },
    'home': { ar: 'الرئيسية', en: 'Home' },
    'date': { ar: 'التاريخ', en: 'Date' },
    'name': { ar: 'اسم الملف', en: 'File Name' },
    'rows': { ar: 'عدد السجلات', en: 'Records' },
    'actions': { ar: 'إجراءات', en: 'Actions' },
    'load': { ar: 'تحميل', en: 'Load' },
    'noArchives': { ar: 'لا توجد ملفات محفوظة', en: 'No saved archives found' },
    'loading': { ar: 'جاري التحميل...', en: 'Loading...' },
  }
  return translations[key]?.[language.value] || key
}

const fetchArchives = async () => {
  try {
    archives.value = await $fetch('/api/archive/list')
  } catch (e) {
    console.error(e)
  } finally {
    isLoading.value = false
  }
}

const loadArchive = async (id: string) => {
  try {
    const data: any = await $fetch(`/api/archive/${id}`)
    
    // Update global state
    useState('dashboardData').value = data.data
    useState('dashboardColumns').value = data.columns
    
    router.push('/dashboard')
  } catch (e) {
    alert('Failed to load archive')
  }
}

onMounted(fetchArchives)
</script>

<template>
  <div :dir="language === 'ar' ? 'rtl' : 'ltr'" class="min-h-screen bg-orange-50 font-sans p-8">
    
    <!-- Header -->
    <div class="flex justify-between items-center mb-8">
      <h1 class="text-3xl font-black text-gray-900 flex items-center gap-2">
        <span>🗄️</span> {{ t('archiveTitle') }}
      </h1>
      <button @click="router.push('/')" class="btn-cartoon bg-white text-black hover:bg-gray-100">
        🏠 {{ t('home') }}
      </button>
    </div>

    <!-- List -->
    <div v-if="isLoading" class="text-center py-12">
      <p class="text-xl font-bold text-gray-500 animate-pulse">{{ t('loading') }}</p>
    </div>

    <div v-else-if="archives.length === 0" class="text-center py-12 bg-white rounded-3xl border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
      <div class="text-6xl mb-4">📂</div>
      <p class="text-xl font-bold text-gray-500">{{ t('noArchives') }}</p>
    </div>

    <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <div v-for="item in archives" :key="item.id" class="card-cartoon bg-white group hover:bg-orange-50 transition-colors">
        <div class="flex justify-between items-start mb-4">
          <div class="bg-orange-100 p-3 rounded-xl border-2 border-black">
            <span class="text-2xl">📄</span>
          </div>
          <span class="text-xs font-bold bg-gray-100 px-2 py-1 rounded-lg border border-black">
            {{ new Date(item.date).toLocaleDateString() }}
          </span>
        </div>
        
        <h3 class="text-xl font-black text-gray-800 mb-2 truncate">{{ item.name }}</h3>
        <p class="text-sm text-gray-500 font-bold mb-6">
          {{ item.rowCount }} {{ t('rows') }}
        </p>

        <button @click="loadArchive(item.id)" class="w-full btn-cartoon bg-blue-500 text-white hover:bg-blue-600 flex justify-center items-center gap-2">
          <span>📂</span> {{ t('load') }}
        </button>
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
</style>
