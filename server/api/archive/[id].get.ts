export default defineEventHandler(async (event) => {
    const id = getRouterParam(event, 'id')
    if (!id) {
        throw createError({
            statusCode: 400,
            statusMessage: 'ID is required'
        })
    }

    const item = await useStorage('data').getItem(id)

    if (!item) {
        throw createError({
            statusCode: 404,
            statusMessage: 'Archive not found'
        })
    }

    return item
})
