export default defineEventHandler(async (event) => {
    // TEST MODE: Use default user
    const session = {
        username: 'test_user'
    }

    const { prompt } = await readBody(event)

    if (!prompt) {
        throw createError({
            statusCode: 400,
            statusMessage: 'Prompt is required'
        })
    }

    const id = Date.now().toString()
    const favoriteItem = {
        id,
        prompt,
        date: new Date().toISOString(),
        username: session.username
    }

    await useStorage('data').setItem(`favorite:${session.username}:${id}`, favoriteItem)

    return { success: true, id }
})
