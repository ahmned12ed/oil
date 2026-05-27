export default defineEventHandler(async (event) => {
    const { username, password } = await readBody(event)

    if (!username || !password) {
        throw createError({
            statusCode: 400,
            statusMessage: 'Username and password are required'
        })
    }

    // Check if user already exists
    const userKey = `user:${username}`
    const existingUser = await useStorage('data').getItem(userKey)

    if (existingUser) {
        throw createError({
            statusCode: 409,
            statusMessage: 'Username already exists'
        })
    }

    // Create new user
    await useStorage('data').setItem(userKey, {
        username,
        password, // In production, hash this!
        createdAt: new Date().toISOString()
    })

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
