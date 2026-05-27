import { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold } from '@google/generative-ai'

interface CustomerData {
    id: string
    name: string
    totalSpent: number
    purchaseFrequency: number
    lastPurchaseDate: string
    averageOrderValue: number
    productCategories: string[]
}

interface InventoryData {
    productId: string
    productName: string
    currentStock: number
    salesHistory: number[]
    category: string
    seasonality?: string
}

interface PricingData {
    productId: string
    productName: string
    currentPrice: number
    cost: number
    salesVolume: number[]
    priceHistory: number[]
}

/**
 * AI-Powered Customer Segmentation
 * تجزئة العملاء بناءً على سلوك الشراء
 */
export async function segmentCustomers(customers: CustomerData[], apiKey: string) {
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

    const prompt = `You are an expert data analyst specializing in customer segmentation.

Analyze the following customer data and segment them into meaningful groups based on:
- Purchase value (RFM Analysis)
- Purchase frequency
- Product preferences
- Churn risk

Customer Data:
${JSON.stringify(customers, null, 2)}

Provide a detailed segmentation with:
1. Segment names (in Arabic and English)
2. Customer IDs in each segment
3. Characteristics of each segment
4. Marketing recommendations for each segment
5. Churn risk assessment (Low/Medium/High)

Format the response as JSON with this structure:
{
  "segments": [
    {
      "nameAr": "العملاء المخلصون ذوو الإنفاق العالي",
      "nameEn": "High-Value Loyal Customers",
      "customerIds": [],
      "characteristics": "",
      "marketingRecommendations": "",
      "churnRisk": "Low",
      "averageValue": 0,
      "count": 0
    }
  ],
  "insights": "",
  "actionItems": []
}`

    try {
        const result = await model.generateContent(prompt)
        const response = await result.response
        const text = response.text()

        // Extract JSON from response
        const jsonMatch = text.match(/\{[\s\S]*\}/)
        if (jsonMatch) {
            return JSON.parse(jsonMatch[0])
        }

        return { error: 'Failed to parse AI response', rawResponse: text }
    } catch (error: any) {
        console.error('Customer Segmentation Error:', error)
        return { error: error.message }
    }
}

/**
 * Predictive Inventory Analysis
 * التنبؤ بالطلب وتحسين المخزون
 */
export async function predictInventory(inventory: InventoryData[], apiKey: string) {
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

    const prompt = `You are an expert in inventory management and demand forecasting.

Analyze the following inventory data and provide predictions:

Inventory Data:
${JSON.stringify(inventory, null, 2)}

For each product, provide:
1. Stock risk level (Low/Medium/High) with color code (green/yellow/red)
2. Predicted days until stockout
3. Recommended reorder quantity
4. Optimal reorder date
5. Seasonal trends if any

Consider:
- Historical sales patterns
- Current stock levels
- Seasonality factors
- Category trends

Format as JSON:
{
  "predictions": [
    {
      "productId": "",
      "productName": "",
      "riskLevel": "Medium",
      "riskColor": "yellow",
      "daysUntilStockout": 15,
      "recommendedReorderQty": 100,
      "reorderDate": "2025-12-01",
      "reasoning": "",
      "seasonalityNote": ""
    }
  ],
  "overallInsights": "",
  "urgentActions": []
}`

    try {
        const result = await model.generateContent(prompt)
        const response = await result.response
        const text = response.text()

        const jsonMatch = text.match(/\{[\s\S]*\}/)
        if (jsonMatch) {
            return JSON.parse(jsonMatch[0])
        }

        return { error: 'Failed to parse AI response', rawResponse: text }
    } catch (error: any) {
        console.error('Inventory Prediction Error:', error)
        return { error: error.message }
    }
}

/**
 * Dynamic Pricing Recommendations
 * توصيات التسعير الديناميكي
 */
export async function recommendPricing(products: PricingData[], apiKey: string) {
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

    const prompt = `You are a pricing strategy expert specializing in profit optimization.

Analyze the following product pricing data and provide dynamic pricing recommendations:

Product Data:
${JSON.stringify(products, null, 2)}

For each product, analyze:
- Price elasticity
- Profit margin optimization
- Competitive positioning
- Time-based pricing opportunities

Provide recommendations with:
1. Suggested price adjustments
2. Optimal timing for price changes
3. Expected impact on profit margin
4. Risk assessment

Format as JSON:
{
  "recommendations": [
    {
      "productId": "",
      "productName": "",
      "currentPrice": 0,
      "suggestedPrice": 0,
      "priceChange": "+10%",
      "timing": "13:00-15:00",
      "expectedImpact": {
        "profitMarginChange": "+5%",
        "volumeChange": "-2%",
        "netProfitChange": "+3%"
      },
      "reasoning": "",
      "riskLevel": "Low"
    }
  ],
  "overallStrategy": "",
  "keyInsights": []
}`

    try {
        const result = await model.generateContent(prompt)
        const response = await result.response
        const text = response.text()

        const jsonMatch = text.match(/\{[\s\S]*\}/)
        if (jsonMatch) {
            return JSON.parse(jsonMatch[0])
        }

        return { error: 'Failed to parse AI response', rawResponse: text }
    } catch (error: any) {
        console.error('Pricing Recommendation Error:', error)
        return { error: error.message }
    }
}

/**
 * Natural Language Query Processing
 * معالجة الاستفسارات بلغة طبيعية
 */
export async function processNaturalQuery(
    query: string,
    contextData: any,
    apiKey: string
) {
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

    const prompt = `You are a business intelligence assistant that answers questions about business data.

Available Data Context:
${JSON.stringify(contextData, null, 2)}

User Question: ${query}

Provide:
1. Direct answer to the question
2. Supporting data/numbers
3. Visualization suggestion (chart type: bar/line/pie/table)
4. Additional insights
5. Response in both Arabic and English

Format as JSON:
{
  "answerEn": "",
  "answerAr": "",
  "data": [],
  "visualizationType": "bar",
  "insights": [],
  "recommendations": []
}`

    try {
        const result = await model.generateContent(prompt)
        const response = await result.response
        const text = response.text()

        const jsonMatch = text.match(/\{[\s\S]*\}/)
        if (jsonMatch) {
            return JSON.parse(jsonMatch[0])
        }

        return { error: 'Failed to parse AI response', rawResponse: text }
    } catch (error: any) {
        console.error('Natural Query Error:', error)
        return { error: error.message }
    }
}
