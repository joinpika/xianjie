import { createI18n } from 'vue-i18n'
import zh from './zh'
import en from './en'

const messages = {
    zh,
    en,
}

const language = (navigator.language || 'zh').toLocaleLowerCase()
const i18n = createI18n({
    // 使用 Composition API 模式，则需要将其设置为false
    legacy: false,
    // 全局注入 $t 函数
    globalInjection: true,
    locale: localStorage.getItem('lang') || language.split('-')[0] || 'zh', // 首先从缓存里拿，没有的话就用浏览器语言，
    fallbackLocale: 'zh', // 设置备用语言
    messages,
})

export default i18n
