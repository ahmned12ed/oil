import type { CurrencyImpactSummary, DualMarginAnalysis, POSTransaction } from '~/types/currency'

// Sample POS transactions (replace with database)
const sampleTransactions: POSTransaction[] = [
    {
        id: 'T001',
        transactionDate: '2025-11-21T10:30:00',
        productId: 'P001',
        productName: 'لابتوب Dell XPS 15',
        quantity: 2,
        unitPriceIQD: 1980000,
        unitPriceUSD: 1500,
        totalIQD: 3960000,
        totalUSD: 3000,
        costPriceIQD: 1320000,
        costPriceUSD: 1000,
        officialRateAtTransaction: 1320,
        marketRateAtTransaction: 1480
    },
    {
        id: 'T002',
        transactionDate: '2025-11-21T11:15:00',
        productId: 'P002',
        productName: 'iPhone 15 Pro',
        quantity: 5,
        unitPriceIQD: 1480000,
        unitPriceUSD: 1000,
        totalIQD: 7400000,
        totalUSD: 5000,
        costPriceIQD: 1036000,
        costPriceUSD: 700,
        officialRateAtTransaction: 1320,
        marketRateAtTransaction: 1480
    },
    {
        id: 'T003',
        transactionDate: '2025-11-21T14:20:00',
        productId: 'P003',
        productName: 'Samsung Galaxy Watch',
        quantity: 8,
        unitPriceIQD: 518000,
        unitPriceUSD: 350,
        totalIQD: 4144000,
        totalUSD: 2800,
        costPriceIQD: 414400,
        costPriceUSD: 280,
        officialRateAtTransaction: 1320,
        marketRateAtTransaction: 1480
    }
]

export default defineEventHandler(async (event) => {
    const query = getQuery(event)
    const { startDate, endDate, rateType } = query

    // Filter transactions by date range
    let transactions = sampleTransactions
    if (startDate && endDate) {
        transactions = transactions.filter(t => {
            const tDate = new Date(t.transactionDate)
            return tDate >= new Date(startDate as string) && tDate <= new Date(endDate as string)
        })
    }

    // Calculate currency impact summary
    const currencyImpact = calculateCurrencyImpact(transactions)

    // Calculate dual margin analysis for top products
    const dualMarginAnalysis = calculateDualMarginAnalysis(transactions)

    // Check for alerts
    const alerts = checkForAlerts(currencyImpact, 1000, 5)

    return {
        success: true,
        data: {
            currencyImpact,
            dualMarginAnalysis,
            alerts,
            transactionCount: transactions.length,
            periodStart: startDate || transactions[0]?.transactionDate,
            periodEnd: endDate || transactions[transactions.length - 1]?.transactionDate
        }
    }
})

function calculateCurrencyImpact(transactions: POSTransaction[]): CurrencyImpactSummary {
    let totalSalesOfficial = 0
    let totalSalesMarket = 0

    transactions.forEach(t => {
        // Calculate using official rate
        totalSalesOfficial += t.totalIQD / t.officialRateAtTransaction

        // Calculate using market rate
        totalSalesMarket += t.totalIQD / t.marketRateAtTransaction
    })

    const totalDifference = totalSalesOfficial - totalSalesMarket
    const differencePercentage = (totalDifference / totalSalesOfficial) * 100

    // For demo, assume previous period had smaller difference
    const previousDifference = totalDifference * 0.8
    const trendPercentage = ((totalDifference - previousDifference) / previousDifference) * 100

    let trend: 'widening' | 'narrowing' | 'stable' = 'stable'
    if (trendPercentage > 2) trend = 'widening'
    else if (trendPercentage < -2) trend = 'narrowing'

    return {
        totalSalesOfficial,
        totalSalesMarket,
        totalDifference,
        differencePercentage,
        trend,
        trendPercentage,
        periodStart: transactions[0]?.transactionDate || new Date().toISOString(),
        periodEnd: transactions[transactions.length - 1]?.transactionDate || new Date().toISOString()
    }
}

function calculateDualMarginAnalysis(transactions: POSTransaction[]): DualMarginAnalysis[] {
    // Group by product
    const productMap = new Map<string, POSTransaction[]>()

    transactions.forEach(t => {
        if (!productMap.has(t.productId)) {
            productMap.set(t.productId, [])
        }
        productMap.get(t.productId)!.push(t)
    })

    const analysis: DualMarginAnalysis[] = []

    productMap.forEach((productTransactions, productId) => {
        const firstTransaction = productTransactions[0]
        let totalSalesIQD = 0
        let totalCostIQD = 0
        let quantitySold = 0

        productTransactions.forEach(t => {
            totalSalesIQD += t.totalIQD
            totalCostIQD += t.costPriceIQD * t.quantity
            quantitySold += t.quantity
        })

        // Calculate using official rate
        const totalSalesUSDOfficial = totalSalesIQD / firstTransaction.officialRateAtTransaction
        const totalCostUSDOfficial = totalCostIQD / firstTransaction.officialRateAtTransaction
        const marginOfficial = ((totalSalesUSDOfficial - totalCostUSDOfficial) / totalSalesUSDOfficial) * 100

        // Calculate using market rate
        const totalSalesUSDMarket = totalSalesIQD / firstTransaction.marketRateAtTransaction
        const totalCostUSDMarket = totalCostIQD / firstTransaction.marketRateAtTransaction
        const marginMarket = ((totalSalesUSDMarket - totalCostUSDMarket) / totalSalesUSDMarket) * 100

        const marginDifference = marginOfficial - marginMarket
        const revenueImpact = totalSalesUSDOfficial - totalSalesUSDMarket

        analysis.push({
            productId,
            productName: firstTransaction.productName,
            totalSalesIQD,
            totalSalesUSD: totalSalesUSDMarket,
            totalCostIQD,
            totalCostUSD: totalCostUSDMarket,
            marginOfficial,
            marginMarket,
            marginDifference,
            quantitySold,
            revenueImpact
        })
    })

    // Sort by quantity sold (top products)
    return analysis.sort((a, b) => b.quantitySold - a.quantitySold).slice(0, 10)
}

function checkForAlerts(impact: CurrencyImpactSummary, thresholdAmount: number, thresholdPercentage: number) {
    const alerts = []

    if (Math.abs(impact.totalDifference) > thresholdAmount) {
        alerts.push({
            id: Date.now().toString(),
            type: 'threshold_exceeded',
            severity: 'high',
            message: `Currency impact exceeded threshold: $${Math.abs(impact.totalDifference).toFixed(2)}`,
            messageAr: `تجاوز تأثير العملة العتبة المحددة: $${Math.abs(impact.totalDifference).toFixed(2)}`,
            amount: impact.totalDifference,
            percentage: impact.differencePercentage,
            timestamp: new Date().toISOString(),
            acknowledged: false
        })
    }

    if (Math.abs(impact.differencePercentage) > thresholdPercentage) {
        alerts.push({
            id: (Date.now() + 1).toString(),
            type: 'threshold_exceeded',
            severity: 'medium',
            message: `Currency impact percentage exceeded: ${impact.differencePercentage.toFixed(2)}%`,
            messageAr: `تجاوزت نسبة تأثير العملة الحد المسموح: ${impact.differencePercentage.toFixed(2)}%`,
            amount: impact.totalDifference,
            percentage: impact.differencePercentage,
            timestamp: new Date().toISOString(),
            acknowledged: false
        })
    }

    if (impact.trend === 'widening' && impact.trendPercentage > 10) {
        alerts.push({
            id: (Date.now() + 2).toString(),
            type: 'rate_change',
            severity: 'high',
            message: `Currency gap is widening rapidly: ${impact.trendPercentage.toFixed(2)}%`,
            messageAr: `الفجوة بين أسعار الصرف تتسع بسرعة: ${impact.trendPercentage.toFixed(2)}%`,
            amount: impact.totalDifference,
            percentage: impact.trendPercentage,
            timestamp: new Date().toISOString(),
            acknowledged: false
        })
    }

    return alerts
}
