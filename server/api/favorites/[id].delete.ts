export default defineEventHandler(async (event) => {
    // TEST MODE: Use default user
    const session = {
        username: 'test_user'
    }

    const id = getRouterParam(event, 'id')
    if (!id) {
        throw createError({ statusCode: 400, statusMessage: 'ID required' })
    }

    const key = `favorite:${session.username}:${id}`
    await useStorage('data').removeItem(key)

    return { success: true }
})
