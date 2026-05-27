import { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold } from '@google/generative-ai'

export default defineEventHandler(async (event) => {
    const body = await readBody(event)
    const { message, data } = body

    if (!message) {
        throw createError({
            statusCode: 400,
            statusMessage: 'Message is required',
        })
    }

    // Get API key from runtime config
    const config = useRuntimeConfig(event)
    const apiKey = config.geminiApiKey

    if (!apiKey || apiKey === 'your_api_key_here' || apiKey === 'AIzaSyDemoKey') {
        console.warn('⚠️ Gemini API key not configured. Using fallback mode.')

        // Enhanced fallback with better analysis
        const total = data?.reduce((sum: number, item: any) => sum + (item.Value || 0), 0) || 0
        const avg = data?.length ? Math.round(total / data.length) : 0
        const highest = data?.reduce((prev: any, current: any) =>
            (prev.Value > current.Value) ? prev : current
        )
        const lowest = data?.reduce((prev: any, current: any) =>
            (prev.Value < current.Value) ? prev : current
        )

        return {
            message: `📊 Data Analysis

🔢 Statistics:
- Categories: ${data?.length || 0}
- Total Value: ${total}
- Average: ${avg}

📈 Highest: ${highest?.Category} (${highest?.Value})
📉 Lowest: ${lowest?.Category} (${lowest?.Value})

💡 Note: To enable AI analysis, add your Google Gemini API key to .env file

⚙️ Setup:
1. Get free API key: https://aistudio.google.com/app/apikey
2. Add to .env: GEMINI_API_KEY=your_key_here
3. Restart server`,
            timestamp: new Date().toISOString(),
            fallback: true,
            needsApiKey: true
        }
    }

    try {
        // Initialize Gemini AI with current free model
        const genAI = new GoogleGenerativeAI(apiKey)
        const model = genAI.getGenerativeModel({
            model: 'gemini-2.5-flash',
            safetySettings: [
                { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_NONE },
                { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_NONE },
                { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_NONE },
                { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_NONE },
            ]
        })

        // Create context with data
        const dataContext = data ? `\n\nCurrent Data:\n${JSON.stringify(data, null, 2)}` : ''

        const prompt = `You are a precise data analyst.
${dataContext}

User Question: ${message}

Rules:
1. You must ONLY answer questions related to the provided data.
2. If the user asks a general question (e.g., "How are you?", "What is the capital of France?", "Tell me a joke") or anything NOT related to the data context, you MUST reply with exactly: "انا محلل بيانات متخصص لا يمكنني الاجابة على الاسئلة العامة".
3. Do NOT answer general questions even if you know the answer.
4. For data-related questions:
   - Answer ONLY the question asked.
   - NO introductions (like "Based on the data", "Here is the analysis").
   - NO conclusions or extra recommendations unless explicitly asked.
   - Be extremely concise and direct.
   - Use numbers and facts directly.
   - If the answer is a number, just give the number and unit.

Example:
Q: What is the total sales?
A: 1,500,000 USD

Answer in the same language as the user's question (Arabic or English) for data questions. For general questions, use the strict refusal message.`

        const result = await model.generateContent(prompt)
        const response = await result.response
        const text = response.text()

        return {
            message: text,
            timestamp: new Date().toISOString(),
            aiPowered: true
        }
    } catch (error: any) {
        console.error('❌ Gemini API Error:', error.message)

        // Check if it's an API key error
        if (error.message?.includes('API_KEY_INVALID') || error.message?.includes('API key')) {
            return {
                message: `⚠️ API Key Error

The API key is invalid. Please check:
1. Get a valid key from: https://aistudio.google.com/app/apikey
2. Add it to .env file
3. Restart the server`,
                timestamp: new Date().toISOString(),
                error: true,
                errorType: 'invalid_api_key'
            }
        }

        // Generic error fallback
        const total = data?.reduce((sum: number, item: any) => sum + (item.Value || 0), 0) || 0
        return {
            message: `⚠️ AI Connection Error

Your question: ${message}

Basic Analysis:
- Categories: ${data?.length || 0}
- Total: ${total}

Error: ${error.message}`,
            timestamp: new Date().toISOString(),
            error: true,
            errorMessage: error.message
        }
    }
})
