export default defineEventHandler(async (event) => {
    const { username, password } = await readBody(event)

    if (!username || !password) {
        throw createError({
            statusCode: 400,
            statusMessage: 'Username and password are required'
        })
    }

    // Get user from storage
    const userKey = `user:${username}`
    const user: any = await useStorage('data').getItem(userKey)

    if (!user) {
        throw createError({
            statusCode: 401,
            statusMessage: 'Invalid credentials'
        })
    }

    // Simple password check (in production, use hashing!)
    if (user.password !== password) {
        throw createError({
            statusCode: 401,
            statusMessage: 'Invalid credentials'
        })
    }

    // Create session
    const sessionId = Date.now().toString() + Math.random().toString(36)
    await useStorage('data').setItem(`session:${sessionId}`, {
        username,
        createdAt: new Date().toISOString()
    })

    return {
        success: true,
        sessionId,
        username
    }
})
