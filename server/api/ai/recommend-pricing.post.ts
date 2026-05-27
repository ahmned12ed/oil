// Auto-imported from server/utils/aiAnalytics

export default defineEventHandler(async (event) => {
    const body = await readBody(event)
    const { products } = body

    if (!products || !Array.isArray(products)) {
        throw createError({
            statusCode: 400,
            statusMessage: 'Product pricing data is required',
        })
    }

    const config = useRuntimeConfig(event)
    const apiKey = config.geminiApiKey

    if (!apiKey) {
        // Simple fallback pricing logic
        return {
            error: 'API key not configured',
            fallback: true,
            recommendations: products.map((product: any) => {
                const currentMargin = ((product.currentPrice - product.cost) / product.currentPrice) * 100
                const avgSales = product.salesVolume?.reduce((a: number, b: number) => a + b, 0) / (product.salesVolume?.length || 1) || 0

                let suggestedPrice = product.currentPrice
                let priceChange = '0%'
                let reasoning = 'Maintain current price'

                if (currentMargin < 20) {
                    suggestedPrice = product.currentPrice * 1.1
                    priceChange = '+10%'
                    reasoning = 'Low margin - increase price to improve profitability'
                } else if (currentMargin > 50 && avgSales < 10) {
                    suggestedPrice = product.currentPrice * 0.95
                    priceChange = '-5%'
                    reasoning = 'High margin but low sales - reduce price to increase volume'
                }

                return {
                    productId: product.productId,
                    productName: product.productName,
                    currentPrice: product.currentPrice,
                    suggestedPrice: Math.round(suggestedPrice * 100) / 100,
                    priceChange,
                    timing: 'All day',
                    expectedImpact: {
                        profitMarginChange: priceChange,
                        volumeChange: priceChange.includes('-') ? '+5%' : '-2%',
                        netProfitChange: '+2%'
                    },
                    reasoning,
                    riskLevel: 'Low'
                }
            })
        }
    }

    try {
        const result = await recommendPricing(products, apiKey)
        return {
            ...result,
            aiPowered: true,
            timestamp: new Date().toISOString()
        }
    } catch (error: any) {
        console.error('Pricing Recommendation API Error:', error)
        throw createError({
            statusCode: 500,
            statusMessage: error.message
        })
    }
})
