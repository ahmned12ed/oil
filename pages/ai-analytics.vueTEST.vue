<script setup lang="ts">
// Get shared state
const dashboardData = useState('dashboardData', () => [])
const dashboardColumns = useState('dashboardColumns', () => [])

// Exchange Rate State
const officialRate = ref(1320)
const marketRate = ref(1480)
const selectedRateType = ref<'official' | 'market'>('market')
const currencyColumn = ref('')

// Use shared state or fallback to empty
const tableData = computed(() => dashboardData.value || [])
const tableColumns = computed(() => dashboardColumns.value || [])

// Auto-detect currency column (numeric column with highest sum or specific name)
watchEffect(() => {
  if (tableColumns.value.length && !currencyColumn.value) {
    const numericCol = tableColumns.value.find(col => 
      ['price', 'amount', 'value', 'cost', 'total', 'سعر', 'مبلغ', 'قيمة'].some(term => col.toLowerCase().includes(term)) &&
      typeof tableData.value[0]?.[col] === 'number'
    )
    if (numericCol) currencyColumn.value = numericCol
    else {
      // Fallback to first numeric column
      currencyColumn.value = tableColumns.value.find(col => typeof tableData.value[0]?.[col] === 'number') || ''
    }
  }
})

// Calculated Data based on Rates
const processedData = computed(() => {
  if (!currencyColumn.value) return tableData.value

  const rate = selectedRateType.value === 'official' ? officialRate.value : marketRate.value
  
  return tableData.value.map(row => {
    const originalValue = Number(row[currencyColumn.value]) || 0
    return {
      ...row,
      // Assuming original data is in USD, convert to IQD
      // Or if original is IQD, we might want to see USD. 
      // Let's assume we are calculating the Local Currency value from a USD base for this demo,
      // OR simply adjusting the valuation.
      // For a generic "Dual Rate" system, usually we want to see the impact on value.
      
      // Let's create a new calculated column
      [`Valuation (${selectedRateType.value})`]: Math.round(originalValue * rate)
    }
  })
})

const totalValue = computed(() => {
  if (!tableData.value.length || !currencyColumn.value) return 0
  return tableData.value.reduce((acc, curr) => acc + (Number(curr[currencyColumn.value]) || 0), 0)
})

const totalValueOfficial = computed(() => totalValue.value * officialRate.value)
const totalValueMarket = computed(() => totalValue.value * marketRate.value)
const valueDifference = computed(() => totalValueMarket.value - totalValueOfficial.value)
const differencePercentage = computed(() => (valueDifference.value / totalValueOfficial.value) * 100)

const averageValue = computed(() => {
  if (!tableData.value.length) return 0
  return Math.round(totalValue.value / tableData.value.length)
})

const topCategory = computed(() => {
  if (!tableData.value.length) return 'N/A'
  
  const numericCol = currencyColumn.value
  const labelCol = tableColumns.value.find(col => typeof tableData.value[0]?.[col] === 'string')
  
  if (!numericCol || !labelCol) return 'N/A'
  
  const topItem = tableData.value.reduce((prev, current) => 
    ((Number(prev[numericCol]) || 0) > (Number(current[numericCol]) || 0)) ? prev : current
  )
  
  return topItem[labelCol]
})

const randomizeData = () => {
  alert('Using real uploaded data. Upload a new file to change data.')
}
</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-8">
    <header class="mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
      <div>
        <h1 class="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          Analytics Dashboard
        </h1>
        <p class="text-gray-600 mt-1">Real-time insights with Dual Exchange Rate Analysis</p>
      </div>
      
      <!-- Rate Controls -->
      <div class="bg-white p-4 rounded-xl shadow-md flex flex-wrap gap-4 items-center">
        <div class="flex flex-col">
          <label class="text-xs text-gray-500 font-semibold">Official Rate</label>
          <input v-model="officialRate" type="number" class="border rounded px-2 py-1 w-24 text-sm font-bold text-blue-600" />
        </div>
        <div class="flex flex-col">
          <label class="text-xs text-gray-500 font-semibold">Market Rate</label>
          <input v-model="marketRate" type="number" class="border rounded px-2 py-1 w-24 text-sm font-bold text-purple-600" />
        </div>
        <div class="h-8 w-px bg-gray-200 mx-2"></div>
        <div class="flex bg-gray-100 rounded-lg p-1">
          <button 
            @click="selectedRateType = 'official'"
            :class="['px-4 py-1 rounded-md text-sm font-medium transition-all', selectedRateType === 'official' ? 'bg-white shadow text-blue-600' : 'text-gray-500 hover:text-gray-700']"
          >
            Official
          </button>
          <button 
            @click="selectedRateType = 'market'"
            :class="['px-4 py-1 rounded-md text-sm font-medium transition-all', selectedRateType === 'market' ? 'bg-white shadow text-purple-600' : 'text-gray-500 hover:text-gray-700']"
          >
            Market
          </button>
        </div>
      </div>
    </header>

    <main class="grid grid-cols-1 gap-8">
      <!-- Currency Impact Card -->
      <div class="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-6 text-white shadow-xl">
        <div class="flex flex-col md:flex-row justify-between items-center gap-6">
          <div class="text-center md:text-left">
            <h3 class="text-indigo-100 text-sm font-medium uppercase tracking-wider mb-1">Total Valuation Difference</h3>
            <div class="flex items-baseline gap-2">
              <span class="text-4xl font-bold">{{ valueDifference.toLocaleString() }}</span>
              <span class="text-indigo-200">IQD</span>
            </div>
            <p class="text-indigo-200 text-sm mt-1">
              Difference between Market and Official valuation
            </p>
          </div>
          
          <div class="flex gap-8">
            <div class="text-center">
              <p class="text-indigo-200 text-xs uppercase">Official Valuation</p>
              <p class="text-xl font-bold">{{ totalValueOfficial.toLocaleString() }}</p>
            </div>
            <div class="text-center">
              <p class="text-purple-200 text-xs uppercase">Market Valuation</p>
              <p class="text-xl font-bold">{{ totalValueMarket.toLocaleString() }}</p>
            </div>
            <div class="text-center bg-white/10 rounded-lg p-2">
              <p class="text-indigo-100 text-xs uppercase">Impact</p>
              <p class="text-xl font-bold text-green-300">+{{ differencePercentage.toFixed(2) }}%</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Summary Cards -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div class="bg-white p-6 rounded-xl shadow-lg border-l-4 border-blue-500">
          <div class="flex items-center justify-between">
            <div>
              <h3 class="text-gray-500 text-sm font-medium uppercase tracking-wider">Total Base Value</h3>
              <p class="text-4xl font-bold text-gray-800 mt-2">{{ totalValue.toLocaleString() }}</p>
              <p class="text-xs text-gray-400 mt-1">Original Currency (e.g. USD)</p>
            </div>
            <div class="bg-blue-100 p-4 rounded-full">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>
        <div class="bg-white p-6 rounded-xl shadow-lg border-l-4 border-green-500">
          <div class="flex items-center justify-between">
            <div>
              <h3 class="text-gray-500 text-sm font-medium uppercase tracking-wider">Current Valuation</h3>
              <p class="text-4xl font-bold text-gray-800 mt-2">
                {{ (selectedRateType === 'official' ? totalValueOfficial : totalValueMarket).toLocaleString() }}
              </p>
              <p class="text-xs text-gray-400 mt-1">
                In Local Currency ({{ selectedRateType }})
              </p>
            </div>
            <div class="bg-green-100 p-4 rounded-full">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
          </div>
        </div>
        <div class="bg-white p-6 rounded-xl shadow-lg border-l-4 border-purple-500">
          <div class="flex items-center justify-between">
            <div>
              <h3 class="text-gray-500 text-sm font-medium uppercase tracking-wider">Top Category</h3>
              <p class="text-4xl font-bold text-gray-800 mt-2">{{ topCategory }}</p>
            </div>
            <div class="bg-purple-100 p-4 rounded-full">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      <div class="w-full">
        <!-- Pass processed data to charts if needed, or raw data -->
        <DataCharts :data="tableData" :columns="tableColumns" />
      </div>

      <!-- AI Chat Assistant -->
      <div class="w-full">
        <AIChat :data="tableData" />
      </div>

      <!-- Data Table -->
      <div class="bg-white rounded-xl shadow-md overflow-hidden">
        <div class="p-6 border-b border-gray-100 flex justify-between items-center">
          <h2 class="text-xl font-bold text-gray-800">Raw Data Analysis</h2>
          <div class="flex items-center gap-2">
            <span class="text-sm text-gray-500">Target Column:</span>
            <select v-model="currencyColumn" class="border rounded px-2 py-1 text-sm">
              <option v-for="col in tableColumns" :key="col" :value="col">{{ col }}</option>
            </select>
          </div>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="bg-gray-50">
                <th v-for="col in tableColumns" :key="col" class="p-4 font-semibold text-gray-600 border-b">
                  {{ col }}
                </th>
                <th class="p-4 font-semibold text-indigo-600 border-b bg-indigo-50">
                  Valuation ({{ selectedRateType }})
                </th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(row, index) in tableData" :key="index" class="hover:bg-gray-50 transition-colors">
                <td v-for="col in tableColumns" :key="col" class="p-4 border-b text-gray-700">
                  {{ row[col] }}
                </td>
                <td class="p-4 border-b font-bold text-indigo-600 bg-indigo-50/30">
                  {{ (Number(row[currencyColumn]) * (selectedRateType === 'official' ? officialRate : marketRate)).toLocaleString() }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </main>
  </div>
</template>
