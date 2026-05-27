import type { ExchangeRate } from '~/types/currency'

// In-memory storage (replace with database in production)
let exchangeRates: ExchangeRate[] = [
    {
        id: '1',
        officialRate: 1320, // IQD to USD official rate
        marketRate: 1480, // IQD to USD market rate
        effectiveDate: '2025-11-21',
        baseCurrency: 'IQD',
        targetCurrency: 'USD',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    }
]

export default defineEventHandler(async (event) => {
    const method = event.method

    if (method === 'GET') {
        // Get all exchange rates or filter by date
        const query = getQuery(event)
        const { date, latest } = query

        if (latest === 'true') {
            // Return the most recent rate
            const latestRate = exchangeRates.sort((a, b) =>
                new Date(b.effectiveDate).getTime() - new Date(a.effectiveDate).getTime()
            )[0]

            return {
                success: true,
                data: latestRate
            }
        }

        if (date) {
            // Return rate for specific date
            const rateForDate = exchangeRates.find(r => r.effectiveDate === date) ||
                exchangeRates.sort((a, b) =>
                    new Date(b.effectiveDate).getTime() - new Date(a.effectiveDate).getTime()
                ).find(r => new Date(r.effectiveDate) <= new Date(date as string))

            return {
                success: true,
                data: rateForDate
            }
        }

        return {
            success: true,
            data: exchangeRates.sort((a, b) =>
                new Date(b.effectiveDate).getTime() - new Date(a.effectiveDate).getTime()
            )
        }
    }

    if (method === 'POST') {
        // Create new exchange rate
        const body = await readBody(event)
        const { officialRate, marketRate, effectiveDate, baseCurrency, targetCurrency } = body

        if (!officialRate || !marketRate || !effectiveDate) {
            throw createError({
                statusCode: 400,
                statusMessage: 'Missing required fields: officialRate, marketRate, effectiveDate'
            })
        }

        const newRate: ExchangeRate = {
            id: Date.now().toString(),
            officialRate: Number(officialRate),
            marketRate: Number(marketRate),
            effectiveDate,
            baseCurrency: baseCurrency || 'IQD',
            targetCurrency: targetCurrency || 'USD',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        }

        exchangeRates.push(newRate)

        // Calculate gain/loss from previous rate
        const previousRate = exchangeRates
            .filter(r => new Date(r.effectiveDate) < new Date(effectiveDate))
            .sort((a, b) => new Date(b.effectiveDate).getTime() - new Date(a.effectiveDate).getTime())[0]

        let impactAnalysis = null
        if (previousRate) {
            const marketRateChange = ((newRate.marketRate - previousRate.marketRate) / previousRate.marketRate) * 100
            const officialRateChange = ((newRate.officialRate - previousRate.officialRate) / previousRate.officialRate) * 100

            impactAnalysis = {
                marketRateChange: marketRateChange.toFixed(2) + '%',
                officialRateChange: officialRateChange.toFixed(2) + '%',
                marketRateDiff: newRate.marketRate - previousRate.marketRate,
                officialRateDiff: newRate.officialRate - previousRate.officialRate,
                spreadChange: (newRate.marketRate - newRate.officialRate) - (previousRate.marketRate - previousRate.officialRate)
            }
        }

        return {
            success: true,
            message: 'Exchange rate created successfully',
            messageAr: 'تم إنشاء سعر الصرف بنجاح',
            data: newRate,
            impactAnalysis
        }
    }

    if (method === 'PUT') {
        // Update existing exchange rate
        const body = await readBody(event)
        const { id, officialRate, marketRate, effectiveDate } = body

        const index = exchangeRates.findIndex(r => r.id === id)
        if (index === -1) {
            throw createError({
                statusCode: 404,
                statusMessage: 'Exchange rate not found'
            })
        }

        exchangeRates[index] = {
            ...exchangeRates[index],
            officialRate: officialRate !== undefined ? Number(officialRate) : exchangeRates[index].officialRate,
            marketRate: marketRate !== undefined ? Number(marketRate) : exchangeRates[index].marketRate,
            effectiveDate: effectiveDate || exchangeRates[index].effectiveDate,
            updatedAt: new Date().toISOString()
        }

        return {
            success: true,
            message: 'Exchange rate updated successfully',
            messageAr: 'تم تحديث سعر الصرف بنجاح',
            data: exchangeRates[index]
        }
    }

    if (method === 'DELETE') {
        // Delete exchange rate
        const query = getQuery(event)
        const { id } = query

        const index = exchangeRates.findIndex(r => r.id === id)
        if (index === -1) {
            throw createError({
                statusCode: 404,
                statusMessage: 'Exchange rate not found'
            })
        }

        const deleted = exchangeRates.splice(index, 1)[0]

        return {
            success: true,
            message: 'Exchange rate deleted successfully',
            messageAr: 'تم حذف سعر الصرف بنجاح',
            data: deleted
        }
    }

    throw createError({
        statusCode: 405,
        statusMessage: 'Method not allowed'
    })
})
