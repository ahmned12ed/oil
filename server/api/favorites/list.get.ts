export default defineEventHandler(async (event) => {
    // TEST MODE: Use default user
    const session = {
        username: 'test_user'
    }

    const keys = await useStorage('data').getKeys()
    const userFavoritePrefix = `favorite:${session.username}:`

    const userKeys = keys.filter(key => key.startsWith(userFavoritePrefix))

    const favorites = await Promise.all(
        userKeys.map(async (key) => {
            const item: any = await useStorage('data').getItem(key)
            if (!item) return null
            return {
                id: item.id,
                prompt: item.prompt,
                date: item.date
            }
        })
    )

    return favorites.filter(Boolean).sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime())
})
