export default defineEventHandler(async (event) => {
    const sessionId = getCookie(event, 'sessionId')

    if (!sessionId) {
        throw createError({
            statusCode: 401,
            statusMessage: 'Not authenticated'
        })
    }

    const session: any = await useStorage('data').getItem(`session:${sessionId}`)

    if (!session) {
        throw createError({
            statusCode: 401,
            statusMessage: 'Invalid session'
        })
    }

    return {
        username: session.username
    }
})
