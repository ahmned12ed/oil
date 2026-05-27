<script setup lang="ts">
const router = useRouter()
const isLogin = ref(true)
const username = ref('')
const password = ref('')
const isLoading = ref(false)
const errorMsg = ref('')

const language = useState<'ar' | 'en'>('language', () => 'ar')

const t = (key: string) => {
  const translations: Record<string, { ar: string, en: string }> = {
    'login': { ar: 'تسجيل الدخول', en: 'Login' },
    'register': { ar: 'إنشاء حساب', en: 'Register' },
    'username': { ar: 'اسم المستخدم', en: 'Username' },
    'password': { ar: 'كلمة المرور', en: 'Password' },
    'submit': { ar: 'دخول', en: 'Submit' },
    'switchToRegister': { ar: 'ليس لديك حساب؟ سجل الآن', en: "Don't have an account? Register" },
    'switchToLogin': { ar: 'لديك حساب؟ سجل الدخول', en: 'Have an account? Login' },
    'title': { ar: 'نظام تحليل البيانات', en: 'Data Analytics System' },
  }
  return translations[key]?.[language.value] || key
}

const handleSubmit = async () => {
  if (!username.value || !password.value) {
    errorMsg.value = 'Please fill all fields'
    return
  }

  isLoading.value = true
  errorMsg.value = ''

  try {
    const endpoint = isLogin.value ? '/api/auth/login' : '/api/auth/register'
    const response: any = await $fetch(endpoint, {
      method: 'POST',
      body: {
        username: username.value,
        password: password.value
      }
    })

    // Save session
    document.cookie = `sessionId=${response.sessionId}; path=/; max-age=86400`
    
    // Redirect to home
    router.push('/')
  } catch (e: any) {
    errorMsg.value = e.data?.statusMessage || 'An error occurred'
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <div :dir="language === 'ar' ? 'rtl' : 'ltr'" class="min-h-screen bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center p-4 font-sans">
    
    <div class="card-cartoon bg-white max-w-md w-full text-center">
      <!-- Logo -->
      <div class="w-20 h-20 bg-orange-100 border-4 border-black rounded-2xl mx-auto mb-6 flex items-center justify-center shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] rotate-3">
        <span class="text-4xl">🔐</span>
      </div>

      <h1 class="text-3xl font-black mb-2 text-gray-900">
        {{ t('title') }}
      </h1>
      <p class="text-lg font-bold text-gray-600 mb-8">
        {{ isLogin ? t('login') : t('register') }}
      </p>

      <!-- Error Message -->
      <div v-if="errorMsg" class="mb-4 p-3 bg-red-100 border-2 border-red-500 rounded-xl text-red-700 font-bold text-sm">
        {{ errorMsg }}
      </div>

      <!-- Form -->
      <form @submit.prevent="handleSubmit" class="space-y-4 text-start">
        <div>
          <label class="block text-sm font-black text-gray-700 mb-2">{{ t('username') }}</label>
          <input 
            v-model="username"
            type="text" 
            class="w-full p-3 rounded-xl border-2 border-black focus:outline-none focus:shadow-[4px_4px_0px_0px_#ea580c] transition-all"
            :placeholder="t('username')"
          />
        </div>

        <div>
          <label class="block text-sm font-black text-gray-700 mb-2">{{ t('password') }}</label>
          <input 
            v-model="password"
            type="password" 
            class="w-full p-3 rounded-xl border-2 border-black focus:outline-none focus:shadow-[4px_4px_0px_0px_#ea580c] transition-all"
            :placeholder="t('password')"
          />
        </div>

        <button 
          type="submit"
          :disabled="isLoading"
          class="w-full btn-cartoon bg-orange-600 text-white hover:bg-orange-700 disabled:opacity-50"
        >
          {{ isLoading ? '...' : t('submit') }}
        </button>
      </form>

      <!-- Toggle -->
      <button 
        @click="isLogin = !isLogin; errorMsg = ''"
        class="mt-6 text-sm font-bold text-orange-600 hover:text-orange-700 underline"
      >
        {{ isLogin ? t('switchToRegister') : t('switchToLogin') }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.btn-cartoon {
  @apply font-bold border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-1 hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] active:translate-y-0 active:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all rounded-xl px-6 py-3;
}

.card-cartoon {
  @apply border-4 border-black rounded-3xl shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] p-8;
}
</style>
