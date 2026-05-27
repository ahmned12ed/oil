/**
 * Currency Exchange Rate Types
 * أنواع بيانات أسعار الصرف
 */

export interface ExchangeRate {
    id: string
    officialRate: number // سعر الصرف الرسمي/البنكي
    marketRate: number // سعر الصرف التشغيلي/الموازي
    effectiveDate: string // تاريخ سريان السعر
    baseCurrency: 'USD' | 'EUR' | 'IQD' // العملة المرجعية
    targetCurrency: 'USD' | 'EUR' | 'IQD'
    createdAt: string
    updatedAt: string
}

export interface CurrencySettings {
    baseCurrency: 'USD' | 'EUR' | 'IQD'
    alertThreshold: number // عتبة التنبيه بالدولار
    alertThresholdPercentage: number // عتبة التنبيه بالنسبة المئوية
    autoUpdateRates: boolean
    lastUpdated: string
}

export interface POSTransaction {
    id: string
    transactionDate: string
    productId: string
    productName: string
    quantity: number
    unitPriceIQD: number // سعر الوحدة بالدينار
    unitPriceUSD: number // سعر الوحدة بالدولار
    totalIQD: number
    totalUSD: number
    costPriceIQD: number // تكلفة الشراء بالدينار
    costPriceUSD: number // تكلفة الشراء بالدولار
    officialRateAtTransaction: number // السعر الرسمي وقت المعاملة
    marketRateAtTransaction: number // السعر السوقي وقت المعاملة
    branchId?: string
    cashierId?: string
}

export interface DualMarginAnalysis {
    productId: string
    productName: string
    totalSalesIQD: number
    totalSalesUSD: number
    totalCostIQD: number
    totalCostUSD: number
    marginOfficial: number // هامش الربح بالسعر الرسمي (%)
    marginMarket: number // هامش الربح بسعر السوق (%)
    marginDifference: number // فرق الهامش (%)
    quantitySold: number
    revenueImpact: number // تأثير فرق السعر على الإيرادات
}

export interface CurrencyImpactSummary {
    totalSalesOfficial: number // إجمالي المبيعات بالسعر الرسمي
    totalSalesMarket: number // إجمالي المبيعات بسعر السوق
    totalDifference: number // الفرق الإجمالي
    differencePercentage: number // نسبة الفرق
    trend: 'widening' | 'narrowing' | 'stable' // اتجاه الفرق
    trendPercentage: number // نسبة التغير في الاتجاه
    periodStart: string
    periodEnd: string
}

export interface CurrencyAlert {
    id: string
    type: 'threshold_exceeded' | 'rate_change' | 'margin_impact'
    severity: 'low' | 'medium' | 'high'
    message: string
    messageAr: string
    amount: number
    percentage: number
    timestamp: string
    acknowledged: boolean
}

export type RateType = 'official' | 'market'

export interface ProfitabilityView {
    rateType: RateType
    totalRevenue: number
    totalCost: number
    grossProfit: number
    grossMargin: number
    netImpact: number // التأثير الصافي مقارنة بالسعر الآخر
}
