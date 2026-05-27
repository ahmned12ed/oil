export default defineEventHandler(async (event) => {
    // TEST MODE: Use default user
    const session = {
        username: 'test_user'
    }

    const keys = await useStorage('data').getKeys()
    const userArchivePrefix = `archive:${session.username}:`

    const userKeys = keys.filter(key => key.startsWith(userArchivePrefix))

    const archives = await Promise.all(
        userKeys.map(async (key) => {
            const item: any = await useStorage('data').getItem(key)
            if (!item) return null
            return {
                id: item.id,
                name: item.name,
                date: item.date,
                rowCount: item.rowCount
            }
        })
    )

    return archives.filter(Boolean).sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime())
})
