// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
    compatibilityDate: '2024-11-01',
    devtools: { enabled: true },

    nitro: {
        preset: 'vercel', // يمكن تغييره إلى 'netlify' أو 'cloudflare'
        storage: {
            data: {
                driver: 'fs',
                base: './.data/archive'
            }
        }
    },

    modules: ['@nuxtjs/tailwindcss'],
    css: ['~/assets/css/main.css'],

    app: {
        head: {
            title: 'شركة المهندس اويل لتبديل زيوت وفلاتر السيارات العالمية',
            htmlAttrs: {
                lang: 'ar',
                dir: 'rtl'
            },
            meta: [
                { charset: 'utf-8' },
                { name: 'viewport', content: 'width=device-width, initial-scale=1' },
                { name: 'description', content: 'شركة المهندس اويل لتبديل زيوت وفلاتر السيارات العالمية - نظام نقاط البيع والمخزن المتكامل' },
                { name: 'keywords', content: 'المهندس اويل, زيوت, فلاتر, سيارات, نقاط بيع, مخزن' },
                { name: 'theme-color', content: '#facc15' },
                { property: 'og:title', content: 'شركة المهندس اويل لتبديل زيوت وفلاتر السيارات' },
                { property: 'og:description', content: 'نظام نقاط البيع والمخزن المتكامل لشركة المهندس اويل' },
                { property: 'og:type', content: 'website' },
                { property: 'og:image', content: '/logo.svg' },
            ],
            link: [
                { rel: 'icon', type: 'image/svg+xml', href: '/logo.svg' },
                { rel: 'apple-touch-icon', href: '/logo.svg' }
            ]
        }
    },

    runtimeConfig: {
        geminiApiKey: 'AIzaSyBDlRSN3Su_sGhxiabQrHDHr2HBepi8jT8'
    }
})
