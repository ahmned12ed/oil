export default defineEventHandler(async (event) => {
    // TEST MODE: Use default user
    const session = {
        username: 'test_user'
    }

    const body = await readBody(event)
    const { name, data, columns } = body

    if (!data || !name) {
        throw createError({
            statusCode: 400,
            statusMessage: 'Data and Name are required'
        })
    }

    const id = Date.now().toString()
    const archiveItem = {
        id,
        name,
        date: new Date().toISOString(),
        data,
        columns,
        rowCount: data.length,
        username: session.username
    }

    await useStorage('data').setItem(`archive:${session.username}:${id}`, archiveItem)

    return { success: true, id }
})
