import { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold } from '@google/generative-ai'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const { prompt, data } = body

  if (!prompt) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Prompt is required',
    })
  }

  const config = useRuntimeConfig(event)
  const apiKey = config.geminiApiKey

  if (!apiKey) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Gemini API key not configured',
    })
  }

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

  // Limit data to avoid token limits
  const dataContext = data ? JSON.stringify(data.slice(0, 50), null, 2) : '[]'

  const systemPrompt = `You are a chart generation expert.
    Your task is to convert a user's natural language description into a valid Chart.js configuration JSON.
    
    Current Data Context (first 50 rows):
    ${dataContext}

    User Request: "${prompt}"

    Rules:
    1. Return ONLY valid JSON. No markdown, no explanations.
    2. The JSON must have this structure:
       {
         "type": "bar" | "pie" | "line" | "scatter",
         "data": {
           "labels": [],
           "datasets": [
             {
               "label": "Dataset Label",
               "data": [],
               "backgroundColor": [], 
               "borderColor": "",
               "borderWidth": 1
             }
           ]
         },
         "options": {
           "plugins": {
             "title": { "display": true, "text": "Chart Title" },
             "legend": { "position": "bottom" }
           },
           "scales": {} // Optional, add if needed for axis titles
         }
       }
    3. Map the user's request to the provided data columns.
    4. If the user asks for specific colors, apply them.
    5. If the user asks for specific titles/labels, apply them.
    6. For 'scatter' charts, 'data' in datasets must be array of objects {x, y}.
    7. Ensure the data arrays in the response match the actual data values from the context.
    `

  try {
    const result = await model.generateContent(systemPrompt)
    const response = await result.response
    const text = response.text()

    // Extract JSON
    const jsonMatch = text.match(/\{[\s\S]*\}/)
    if (!jsonMatch) {
      throw new Error('Failed to generate valid JSON')
    }

    return JSON.parse(jsonMatch[0])
  } catch (error: any) {
    console.error('Chart Generation Error:', error)
    throw createError({
      statusCode: 500,
      statusMessage: error.message,
    })
  }
})
