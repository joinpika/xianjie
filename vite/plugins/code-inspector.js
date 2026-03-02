import { codeInspectorPlugin } from 'code-inspector-plugin'

// 创建 code-inspector 插件配置
// 按住组合键点击页面元素，可自动打开 IDE 并定位到对应源码位置
export default function createCodeInspector() {
  return codeInspectorPlugin({
    bundler: 'vite',
    // 快捷键配置：按住 Option(Mac) / Alt(Windows) + 点击元素
    hotKeys: ['altKey'],
    // 是否在控制台打印提示
    showSwitch: true
  })
}
