// Auto-imported from server/utils/aiAnalytics

export default defineEventHandler(async (event) => {
    const body = await readBody(event)
    const { customers } = body

    if (!customers || !Array.isArray(customers)) {
        throw createError({
            statusCode: 400,
            statusMessage: 'Customer data is required',
        })
    }

    const config = useRuntimeConfig(event)
    const apiKey = config.geminiApiKey

    if (!apiKey) {
        return {
            error: 'API key not configured',
            fallback: true,
            segments: [
                {
                    nameAr: 'العملاء ذوو القيمة العالية',
                    nameEn: 'High-Value Customers',
                    customerIds: customers.filter((c: any) => c.totalSpent > 5000).map((c: any) => c.id),
                    characteristics: 'Customers with high total spending',
                    marketingRecommendations: 'VIP treatment, exclusive offers',
                    churnRisk: 'Low',
                    count: customers.filter((c: any) => c.totalSpent > 5000).length
                },
                {
                    nameAr: 'العملاء المتوسطون',
                    nameEn: 'Medium-Value Customers',
                    customerIds: customers.filter((c: any) => c.totalSpent >= 1000 && c.totalSpent <= 5000).map((c: any) => c.id),
                    characteristics: 'Regular customers with moderate spending',
                    marketingRecommendations: 'Loyalty programs, upselling',
                    churnRisk: 'Medium',
                    count: customers.filter((c: any) => c.totalSpent >= 1000 && c.totalSpent <= 5000).length
                },
                {
                    nameAr: 'العملاء المعرضون للتوقف',
                    nameEn: 'At-Risk Customers',
                    customerIds: customers.filter((c: any) => c.totalSpent < 1000).map((c: any) => c.id),
                    characteristics: 'Low spending, potential churn',
                    marketingRecommendations: 'Re-engagement campaigns, special discounts',
                    churnRisk: 'High',
                    count: customers.filter((c: any) => c.totalSpent < 1000).length
                }
            ]
        }
    }

    try {
        const result = await segmentCustomers(customers, apiKey)
        return {
            ...result,
            aiPowered: true,
            timestamp: new Date().toISOString()
        }
    } catch (error: any) {
        console.error('Customer Segmentation API Error:', error)
        throw createError({
            statusCode: 500,
            statusMessage: error.message
        })
    }
})
