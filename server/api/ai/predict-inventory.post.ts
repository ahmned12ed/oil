// Auto-imported from server/utils/aiAnalytics

export default defineEventHandler(async (event) => {
    const body = await readBody(event)
    const { inventory } = body

    if (!inventory || !Array.isArray(inventory)) {
        throw createError({
            statusCode: 400,
            statusMessage: 'Inventory data is required',
        })
    }

    const config = useRuntimeConfig(event)
    const apiKey = config.geminiApiKey

    if (!apiKey) {
        // Simple fallback prediction
        return {
            error: 'API key not configured',
            fallback: true,
            predictions: inventory.map((item: any) => {
                const avgSales = item.salesHistory?.reduce((a: number, b: number) => a + b, 0) / (item.salesHistory?.length || 1) || 10
                const daysUntilStockout = Math.floor(item.currentStock / avgSales)

                let riskLevel = 'Low'
                let riskColor = 'green'

                if (daysUntilStockout < 7) {
                    riskLevel = 'High'
                    riskColor = 'red'
                } else if (daysUntilStockout < 14) {
                    riskLevel = 'Medium'
                    riskColor = 'yellow'
                }

                return {
                    productId: item.productId,
                    productName: item.productName,
                    riskLevel,
                    riskColor,
                    daysUntilStockout,
                    recommendedReorderQty: Math.ceil(avgSales * 30),
                    reorderDate: new Date(Date.now() + (daysUntilStockout - 7) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                    reasoning: `Based on average sales of ${avgSales.toFixed(0)} units/day`,
                    seasonalityNote: 'Basic calculation without AI analysis'
                }
            })
        }
    }

    try {
        const result = await predictInventory(inventory, apiKey)
        return {
            ...result,
            aiPowered: true,
            timestamp: new Date().toISOString()
        }
    } catch (error: any) {
        console.error('Inventory Prediction API Error:', error)
        throw createError({
            statusCode: 500,
            statusMessage: error.message
        })
    }
})
