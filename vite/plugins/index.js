import vue from '@vitejs/plugin-vue'

import createAutoImport from './auto-import'
import createSvgIcon from './svg-icon'
import createCompression from './compression'
import createSetupExtend from './setup-extend'
import createCodeInspector from './code-inspector'

export default function createVitePlugins(viteEnv, isBuild = false) {
  const vitePlugins = [vue()]
  vitePlugins.push(createAutoImport())
  vitePlugins.push(createSetupExtend())
  vitePlugins.push(createSvgIcon(isBuild))
  // 仅在开发环境启用 code-inspector（按住 Alt/Option + 点击元素可跳转源码）
  !isBuild && vitePlugins.push(createCodeInspector())
  isBuild && vitePlugins.push(...createCompression(viteEnv))
  return vitePlugins
}
