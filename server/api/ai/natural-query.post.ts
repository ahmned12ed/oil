// Auto-imported from server/utils/aiAnalytics

export default defineEventHandler(async (event) => {
    const body = await readBody(event)
    const { query, contextData } = body

    if (!query) {
        throw createError({
            statusCode: 400,
            statusMessage: 'Query is required',
        })
    }

    const config = useRuntimeConfig(event)
    const apiKey = config.geminiApiKey

    if (!apiKey) {
        return {
            error: 'API key not configured',
            fallback: true,
            answerEn: 'AI analysis is not available. Please configure your Gemini API key.',
            answerAr: 'التحليل بالذكاء الاصطناعي غير متاح. يرجى تكوين مفتاح Gemini API الخاص بك.',
            data: [],
            visualizationType: 'table',
            insights: ['Configure API key to enable AI-powered analysis'],
            recommendations: []
        }
    }

    try {
        const result = await processNaturalQuery(query, contextData, apiKey)
        return {
            ...result,
            aiPowered: true,
            timestamp: new Date().toISOString()
        }
    } catch (error: any) {
        console.error('Natural Query API Error:', error)
        throw createError({
            statusCode: 500,
            statusMessage: error.message
        })
    }
})
