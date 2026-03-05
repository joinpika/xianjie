// vite.config.js
import { defineConfig, loadEnv } from "file:///G:/%E5%89%8D%E7%AB%AF%E9%A1%B9%E7%9B%AE/%E5%87%AF%E7%9B%9B/operationsManagement/node_modules/vite/dist/node/index.js";
import path2 from "path";

// vite/plugins/index.js
import vue from "file:///G:/%E5%89%8D%E7%AB%AF%E9%A1%B9%E7%9B%AE/%E5%87%AF%E7%9B%9B/operationsManagement/node_modules/@vitejs/plugin-vue/dist/index.mjs";

// vite/plugins/auto-import.js
import autoImport from "file:///G:/%E5%89%8D%E7%AB%AF%E9%A1%B9%E7%9B%AE/%E5%87%AF%E7%9B%9B/operationsManagement/node_modules/unplugin-auto-import/dist/vite.js";
function createAutoImport() {
  return autoImport({
    imports: [
      "vue",
      "vue-router",
      "pinia"
    ],
    dts: false
  });
}

// vite/plugins/svg-icon.js
import { createSvgIconsPlugin } from "file:///G:/%E5%89%8D%E7%AB%AF%E9%A1%B9%E7%9B%AE/%E5%87%AF%E7%9B%9B/operationsManagement/node_modules/vite-plugin-svg-icons/dist/index.mjs";
import path from "path";
function createSvgIcon(isBuild) {
  return createSvgIconsPlugin({
    iconDirs: [path.resolve(process.cwd(), "src/assets/icons/svg")],
    symbolId: "icon-[dir]-[name]",
    svgoOptions: isBuild
  });
}

// vite/plugins/compression.js
import compression from "file:///G:/%E5%89%8D%E7%AB%AF%E9%A1%B9%E7%9B%AE/%E5%87%AF%E7%9B%9B/operationsManagement/node_modules/vite-plugin-compression/dist/index.mjs";
function createCompression(env) {
  const { VITE_BUILD_COMPRESS } = env;
  const plugin = [];
  if (VITE_BUILD_COMPRESS) {
    const compressList = VITE_BUILD_COMPRESS.split(",");
    if (compressList.includes("gzip")) {
      plugin.push(
        compression({
          ext: ".gz",
          deleteOriginFile: false
        })
      );
    }
    if (compressList.includes("brotli")) {
      plugin.push(
        compression({
          ext: ".br",
          algorithm: "brotliCompress",
          deleteOriginFile: false
        })
      );
    }
  }
  return plugin;
}

// vite/plugins/setup-extend.js
import setupExtend from "file:///G:/%E5%89%8D%E7%AB%AF%E9%A1%B9%E7%9B%AE/%E5%87%AF%E7%9B%9B/operationsManagement/node_modules/unplugin-vue-setup-extend-plus/dist/vite.js";
function createSetupExtend() {
  return setupExtend({});
}

// vite/plugins/code-inspector.js
import { codeInspectorPlugin } from "file:///G:/%E5%89%8D%E7%AB%AF%E9%A1%B9%E7%9B%AE/%E5%87%AF%E7%9B%9B/operationsManagement/node_modules/code-inspector-plugin/dist/index.mjs";
function createCodeInspector() {
  return codeInspectorPlugin({
    bundler: "vite",
    // 快捷键配置：按住 Option(Mac) / Alt(Windows) + 点击元素
    hotKeys: ["altKey"],
    // 是否在控制台打印提示
    showSwitch: true
  });
}

// vite/plugins/index.js
function createVitePlugins(viteEnv, isBuild = false) {
  const vitePlugins = [vue()];
  vitePlugins.push(createAutoImport());
  vitePlugins.push(createSetupExtend());
  vitePlugins.push(createSvgIcon(isBuild));
  !isBuild && vitePlugins.push(createCodeInspector());
  isBuild && vitePlugins.push(...createCompression(viteEnv));
  return vitePlugins;
}

// vite.config.js
import commonjs from "file:///G:/%E5%89%8D%E7%AB%AF%E9%A1%B9%E7%9B%AE/%E5%87%AF%E7%9B%9B/operationsManagement/node_modules/vite-plugin-commonjs/dist/index.mjs";
var __vite_injected_original_dirname = "G:\\\u524D\u7AEF\u9879\u76EE\\\u51EF\u76DB\\operationsManagement";
var baseUrl = "https://kaisheng.t.chinabeiruan.com:3443";
var vite_config_default = defineConfig(({ mode, command }) => {
  const env = loadEnv(mode, process.cwd());
  const { VITE_APP_ENV } = env;
  return {
    // 部署生产环境和开发环境下的URL。
    // 默认情况下，vite 会假设你的应用是被部署在一个域名的根路径上
    // 例如 https://www.ruoyi.vip/。如果应用被部署在一个子路径上，你就需要用这个选项指定这个子路径。例如，如果你的应用被部署在 https://www.ruoyi.vip/admin/，则设置 baseUrl 为 /admin/。
    base: VITE_APP_ENV === "production" ? "/" : "/",
    plugins: [
      ...createVitePlugins(env, command === "build"),
      commonjs()
      // 添加这行
    ],
    resolve: {
      // https://cn.vitejs.dev/config/#resolve-alias
      alias: {
        // 设置路径
        "~": path2.resolve(__vite_injected_original_dirname, "./"),
        // 设置别名
        "@": path2.resolve(__vite_injected_original_dirname, "./src")
      },
      // https://cn.vitejs.dev/config/#resolve-extensions
      extensions: [".mjs", ".js", ".ts", ".jsx", ".tsx", ".json", ".vue"]
    },
    // 添加 optimizeDeps 配置
    optimizeDeps: {
      include: [
        "@/components/vform/VFormDesigner.umd.min.js"
      ]
    },
    // 打包配置
    build: {
      // https://vite.dev/config/build-options.html
      sourcemap: command === "build" ? false : "inline",
      outDir: "dist",
      assetsDir: "assets",
      chunkSizeWarningLimit: 5e3,
      rollupOptions: {
        output: {
          chunkFileNames: "static/js/[name]-[hash].js",
          entryFileNames: "static/js/[name]-[hash].js",
          assetFileNames: "static/[ext]/[name]-[hash].[ext]"
        }
      }
    },
    // vite 相关配置
    // server: {
    //   port: 80,
    //   host: true,
    //   open: true,
    //   proxy: {
    //     // https://cn.vitejs.dev/config/#server-proxy
    //     '/dev-api': {
    //       target: baseUrl,
    //       changeOrigin: true,
    //       rewrite: (p) => p.replace(/^\/dev-api/, '')
    //     },
    //      // springdoc proxy
    //      '^/v3/api-docs/(.*)': {
    //       target: baseUrl,
    //       changeOrigin: true,
    //     }
    //   }
    // },
    server: {
      port: 80,
      host: true,
      open: true,
      proxy: {
        // 参考原vue.config.js中的/api代理配置
        "/api": {
          target: baseUrl,
          changeOrigin: true,
          rewrite: (p) => p.replace(/^\/api/, "/api"),
          // 保持/api前缀，与参考代码的pathRewrite一致
          secure: false
          // 允许HTTPS自签名证书
          // configure: (proxy, options) => {
          //   // Vite的代理配置方式，等效于onProxyReq
          //   proxy.on('proxyReq', (proxyReq, req, res) => {
          //     console.log(`[代理] ${req.method} ${req.url} -> ${proxyReq.path}`);
          //   });
          // }
        },
        // 保留原有的springdoc代理
        "^/v3/api-docs/(.*)": {
          target: baseUrl,
          changeOrigin: true
        }
      }
    },
    css: {
      postcss: {
        plugins: [
          {
            postcssPlugin: "internal:charset-removal",
            AtRule: {
              charset: (atRule) => {
                if (atRule.name === "charset") {
                  atRule.remove();
                }
              }
            }
          }
        ]
      }
    }
  };
});
export {
  vite_config_default as default
};
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsidml0ZS5jb25maWcuanMiLCAidml0ZS9wbHVnaW5zL2luZGV4LmpzIiwgInZpdGUvcGx1Z2lucy9hdXRvLWltcG9ydC5qcyIsICJ2aXRlL3BsdWdpbnMvc3ZnLWljb24uanMiLCAidml0ZS9wbHVnaW5zL2NvbXByZXNzaW9uLmpzIiwgInZpdGUvcGx1Z2lucy9zZXR1cC1leHRlbmQuanMiLCAidml0ZS9wbHVnaW5zL2NvZGUtaW5zcGVjdG9yLmpzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZGlybmFtZSA9IFwiRzpcXFxcXHU1MjREXHU3QUVGXHU5ODc5XHU3NkVFXFxcXFx1NTFFRlx1NzZEQlxcXFxvcGVyYXRpb25zTWFuYWdlbWVudFwiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9maWxlbmFtZSA9IFwiRzpcXFxcXHU1MjREXHU3QUVGXHU5ODc5XHU3NkVFXFxcXFx1NTFFRlx1NzZEQlxcXFxvcGVyYXRpb25zTWFuYWdlbWVudFxcXFx2aXRlLmNvbmZpZy5qc1wiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9pbXBvcnRfbWV0YV91cmwgPSBcImZpbGU6Ly8vRzovJUU1JTg5JThEJUU3JUFCJUFGJUU5JUExJUI5JUU3JTlCJUFFLyVFNSU4NyVBRiVFNyU5QiU5Qi9vcGVyYXRpb25zTWFuYWdlbWVudC92aXRlLmNvbmZpZy5qc1wiO2ltcG9ydCB7IGRlZmluZUNvbmZpZywgbG9hZEVudiB9IGZyb20gJ3ZpdGUnXHJcbmltcG9ydCBwYXRoIGZyb20gJ3BhdGgnXHJcbmltcG9ydCBjcmVhdGVWaXRlUGx1Z2lucyBmcm9tICcuL3ZpdGUvcGx1Z2lucydcclxuaW1wb3J0IGNvbW1vbmpzIGZyb20gJ3ZpdGUtcGx1Z2luLWNvbW1vbmpzJ1xyXG5cclxuLy8gY29uc3QgYmFzZVVybCA9ICdodHRwOi8vbG9jYWxob3N0OjgwODAnXHJcbmNvbnN0IGJhc2VVcmwgPSAnaHR0cHM6Ly9rYWlzaGVuZy50LmNoaW5hYmVpcnVhbi5jb206MzQ0MycgLy8gXHU1NDBFXHU3QUVGXHU2M0E1XHU1M0UzXHJcbi8vIGNvbnN0IGJhc2VVcmwgPSAnaHR0cDovLzE5Mi4xNjguMS4xODc6ODA5MScgLy8gXHU1NDBFXHU3QUVGXHU2M0E1XHU1M0UzXHJcblxyXG4vLyBodHRwczovL3ZpdGVqcy5kZXYvY29uZmlnL1xyXG5leHBvcnQgZGVmYXVsdCBkZWZpbmVDb25maWcoKHsgbW9kZSwgY29tbWFuZCB9KSA9PiB7XHJcbiAgY29uc3QgZW52ID0gbG9hZEVudihtb2RlLCBwcm9jZXNzLmN3ZCgpKVxyXG4gIGNvbnN0IHsgVklURV9BUFBfRU5WIH0gPSBlbnZcclxuICByZXR1cm4ge1xyXG4gICAgLy8gXHU5MEU4XHU3RjcyXHU3NTFGXHU0RUE3XHU3M0FGXHU1ODgzXHU1NDhDXHU1RjAwXHU1M0QxXHU3M0FGXHU1ODgzXHU0RTBCXHU3Njg0VVJMXHUzMDAyXHJcbiAgICAvLyBcdTlFRDhcdThCQTRcdTYwQzVcdTUxQjVcdTRFMEJcdUZGMEN2aXRlIFx1NEYxQVx1NTA0N1x1OEJCRVx1NEY2MFx1NzY4NFx1NUU5NFx1NzUyOFx1NjYyRlx1ODhBQlx1OTBFOFx1N0Y3Mlx1NTcyOFx1NEUwMFx1NEUyQVx1NTdERlx1NTQwRFx1NzY4NFx1NjgzOVx1OERFRlx1NUY4NFx1NEUwQVxyXG4gICAgLy8gXHU0RjhCXHU1OTgyIGh0dHBzOi8vd3d3LnJ1b3lpLnZpcC9cdTMwMDJcdTU5ODJcdTY3OUNcdTVFOTRcdTc1MjhcdTg4QUJcdTkwRThcdTdGNzJcdTU3MjhcdTRFMDBcdTRFMkFcdTVCNTBcdThERUZcdTVGODRcdTRFMEFcdUZGMENcdTRGNjBcdTVDMzFcdTk3MDBcdTg5ODFcdTc1MjhcdThGRDlcdTRFMkFcdTkwMDlcdTk4NzlcdTYzMDdcdTVCOUFcdThGRDlcdTRFMkFcdTVCNTBcdThERUZcdTVGODRcdTMwMDJcdTRGOEJcdTU5ODJcdUZGMENcdTU5ODJcdTY3OUNcdTRGNjBcdTc2ODRcdTVFOTRcdTc1MjhcdTg4QUJcdTkwRThcdTdGNzJcdTU3MjggaHR0cHM6Ly93d3cucnVveWkudmlwL2FkbWluL1x1RkYwQ1x1NTIxOVx1OEJCRVx1N0Y2RSBiYXNlVXJsIFx1NEUzQSAvYWRtaW4vXHUzMDAyXHJcbiAgICBiYXNlOiBWSVRFX0FQUF9FTlYgPT09ICdwcm9kdWN0aW9uJyA/ICcvJyA6ICcvJyxcclxuICAgIHBsdWdpbnM6IFtcclxuICAgICAgLi4uY3JlYXRlVml0ZVBsdWdpbnMoZW52LCBjb21tYW5kID09PSAnYnVpbGQnKSxcclxuICAgICAgY29tbW9uanMoKSAgLy8gXHU2REZCXHU1MkEwXHU4RkQ5XHU4ODRDXHJcbiAgICBdLFxyXG4gICAgcmVzb2x2ZToge1xyXG4gICAgICAvLyBodHRwczovL2NuLnZpdGVqcy5kZXYvY29uZmlnLyNyZXNvbHZlLWFsaWFzXHJcbiAgICAgIGFsaWFzOiB7XHJcbiAgICAgICAgLy8gXHU4QkJFXHU3RjZFXHU4REVGXHU1Rjg0XHJcbiAgICAgICAgJ34nOiBwYXRoLnJlc29sdmUoX19kaXJuYW1lLCAnLi8nKSxcclxuICAgICAgICAvLyBcdThCQkVcdTdGNkVcdTUyMkJcdTU0MERcclxuICAgICAgICAnQCc6IHBhdGgucmVzb2x2ZShfX2Rpcm5hbWUsICcuL3NyYycpXHJcbiAgICAgIH0sXHJcbiAgICAgIC8vIGh0dHBzOi8vY24udml0ZWpzLmRldi9jb25maWcvI3Jlc29sdmUtZXh0ZW5zaW9uc1xyXG4gICAgICBleHRlbnNpb25zOiBbJy5tanMnLCAnLmpzJywgJy50cycsICcuanN4JywgJy50c3gnLCAnLmpzb24nLCAnLnZ1ZSddXHJcbiAgICB9LFxyXG4gICAgLy8gXHU2REZCXHU1MkEwIG9wdGltaXplRGVwcyBcdTkxNERcdTdGNkVcclxuICAgIG9wdGltaXplRGVwczoge1xyXG4gICAgICBpbmNsdWRlOiBbXHJcbiAgICAgICAgJ0AvY29tcG9uZW50cy92Zm9ybS9WRm9ybURlc2lnbmVyLnVtZC5taW4uanMnXHJcbiAgICAgIF1cclxuICAgIH0sXHJcbiAgICAvLyBcdTYyNTNcdTUzMDVcdTkxNERcdTdGNkVcclxuICAgIGJ1aWxkOiB7XHJcbiAgICAgIC8vIGh0dHBzOi8vdml0ZS5kZXYvY29uZmlnL2J1aWxkLW9wdGlvbnMuaHRtbFxyXG4gICAgICBzb3VyY2VtYXA6IGNvbW1hbmQgPT09ICdidWlsZCcgPyBmYWxzZSA6ICdpbmxpbmUnLFxyXG4gICAgICBvdXREaXI6ICdkaXN0JyxcclxuICAgICAgYXNzZXRzRGlyOiAnYXNzZXRzJyxcclxuICAgICAgY2h1bmtTaXplV2FybmluZ0xpbWl0OiA1MDAwLFxyXG4gICAgICByb2xsdXBPcHRpb25zOiB7XHJcbiAgICAgICAgb3V0cHV0OiB7XHJcbiAgICAgICAgICBjaHVua0ZpbGVOYW1lczogJ3N0YXRpYy9qcy9bbmFtZV0tW2hhc2hdLmpzJyxcclxuICAgICAgICAgIGVudHJ5RmlsZU5hbWVzOiAnc3RhdGljL2pzL1tuYW1lXS1baGFzaF0uanMnLFxyXG4gICAgICAgICAgYXNzZXRGaWxlTmFtZXM6ICdzdGF0aWMvW2V4dF0vW25hbWVdLVtoYXNoXS5bZXh0XSdcclxuICAgICAgICB9XHJcbiAgICAgIH1cclxuICAgIH0sXHJcbiAgICAvLyB2aXRlIFx1NzZGOFx1NTE3M1x1OTE0RFx1N0Y2RVxyXG4gICAgLy8gc2VydmVyOiB7XHJcbiAgICAvLyAgIHBvcnQ6IDgwLFxyXG4gICAgLy8gICBob3N0OiB0cnVlLFxyXG4gICAgLy8gICBvcGVuOiB0cnVlLFxyXG4gICAgLy8gICBwcm94eToge1xyXG4gICAgLy8gICAgIC8vIGh0dHBzOi8vY24udml0ZWpzLmRldi9jb25maWcvI3NlcnZlci1wcm94eVxyXG4gICAgLy8gICAgICcvZGV2LWFwaSc6IHtcclxuICAgIC8vICAgICAgIHRhcmdldDogYmFzZVVybCxcclxuICAgIC8vICAgICAgIGNoYW5nZU9yaWdpbjogdHJ1ZSxcclxuICAgIC8vICAgICAgIHJld3JpdGU6IChwKSA9PiBwLnJlcGxhY2UoL15cXC9kZXYtYXBpLywgJycpXHJcbiAgICAvLyAgICAgfSxcclxuICAgIC8vICAgICAgLy8gc3ByaW5nZG9jIHByb3h5XHJcbiAgICAvLyAgICAgICdeL3YzL2FwaS1kb2NzLyguKiknOiB7XHJcbiAgICAvLyAgICAgICB0YXJnZXQ6IGJhc2VVcmwsXHJcbiAgICAvLyAgICAgICBjaGFuZ2VPcmlnaW46IHRydWUsXHJcbiAgICAvLyAgICAgfVxyXG4gICAgLy8gICB9XHJcbiAgICAvLyB9LFxyXG4gICAgc2VydmVyOiB7XHJcbiAgcG9ydDogODAsXHJcbiAgaG9zdDogdHJ1ZSxcclxuICBvcGVuOiB0cnVlLFxyXG4gIHByb3h5OiB7XHJcbiAgICAvLyBcdTUzQzJcdTgwMDNcdTUzOUZ2dWUuY29uZmlnLmpzXHU0RTJEXHU3Njg0L2FwaVx1NEVFM1x1NzQwNlx1OTE0RFx1N0Y2RVxyXG4gICAgJy9hcGknOiB7XHJcbiAgICAgIHRhcmdldDogYmFzZVVybCxcclxuICAgICAgY2hhbmdlT3JpZ2luOiB0cnVlLFxyXG4gICAgICByZXdyaXRlOiAocCkgPT4gcC5yZXBsYWNlKC9eXFwvYXBpLywgJy9hcGknKSwgIC8vIFx1NEZERFx1NjMwMS9hcGlcdTUyNERcdTdGMDBcdUZGMENcdTRFMEVcdTUzQzJcdTgwMDNcdTRFRTNcdTc4MDFcdTc2ODRwYXRoUmV3cml0ZVx1NEUwMFx1ODFGNFxyXG4gICAgICBzZWN1cmU6IGZhbHNlLCAgLy8gXHU1MTQxXHU4QkI4SFRUUFNcdTgxRUFcdTdCN0VcdTU0MERcdThCQzFcdTRFNjZcclxuICAgICAgLy8gY29uZmlndXJlOiAocHJveHksIG9wdGlvbnMpID0+IHtcclxuICAgICAgLy8gICAvLyBWaXRlXHU3Njg0XHU0RUUzXHU3NDA2XHU5MTREXHU3RjZFXHU2NUI5XHU1RjBGXHVGRjBDXHU3QjQ5XHU2NTQ4XHU0RThFb25Qcm94eVJlcVxyXG4gICAgICAvLyAgIHByb3h5Lm9uKCdwcm94eVJlcScsIChwcm94eVJlcSwgcmVxLCByZXMpID0+IHtcclxuICAgICAgLy8gICAgIGNvbnNvbGUubG9nKGBbXHU0RUUzXHU3NDA2XSAke3JlcS5tZXRob2R9ICR7cmVxLnVybH0gLT4gJHtwcm94eVJlcS5wYXRofWApO1xyXG4gICAgICAvLyAgIH0pO1xyXG4gICAgICAvLyB9XHJcbiAgICB9LFxyXG4gICAgLy8gXHU0RkREXHU3NTU5XHU1MzlGXHU2NzA5XHU3Njg0c3ByaW5nZG9jXHU0RUUzXHU3NDA2XHJcbiAgICAnXi92My9hcGktZG9jcy8oLiopJzoge1xyXG4gICAgICB0YXJnZXQ6IGJhc2VVcmwsXHJcbiAgICAgIGNoYW5nZU9yaWdpbjogdHJ1ZSxcclxuICAgIH1cclxuICB9XHJcbn0sXHJcbiAgICBjc3M6IHtcclxuICAgICAgcG9zdGNzczoge1xyXG4gICAgICAgIHBsdWdpbnM6IFtcclxuICAgICAgICAgIHtcclxuICAgICAgICAgICAgcG9zdGNzc1BsdWdpbjogJ2ludGVybmFsOmNoYXJzZXQtcmVtb3ZhbCcsXHJcbiAgICAgICAgICAgIEF0UnVsZToge1xyXG4gICAgICAgICAgICAgIGNoYXJzZXQ6IChhdFJ1bGUpID0+IHtcclxuICAgICAgICAgICAgICAgIGlmIChhdFJ1bGUubmFtZSA9PT0gJ2NoYXJzZXQnKSB7XHJcbiAgICAgICAgICAgICAgICAgIGF0UnVsZS5yZW1vdmUoKVxyXG4gICAgICAgICAgICAgICAgfVxyXG4gICAgICAgICAgICAgIH1cclxuICAgICAgICAgICAgfVxyXG4gICAgICAgICAgfVxyXG4gICAgICAgIF1cclxuICAgICAgfVxyXG4gICAgfVxyXG4gIH1cclxufSlcclxuIiwgImNvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9kaXJuYW1lID0gXCJHOlxcXFxcdTUyNERcdTdBRUZcdTk4NzlcdTc2RUVcXFxcXHU1MUVGXHU3NkRCXFxcXG9wZXJhdGlvbnNNYW5hZ2VtZW50XFxcXHZpdGVcXFxccGx1Z2luc1wiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9maWxlbmFtZSA9IFwiRzpcXFxcXHU1MjREXHU3QUVGXHU5ODc5XHU3NkVFXFxcXFx1NTFFRlx1NzZEQlxcXFxvcGVyYXRpb25zTWFuYWdlbWVudFxcXFx2aXRlXFxcXHBsdWdpbnNcXFxcaW5kZXguanNcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfaW1wb3J0X21ldGFfdXJsID0gXCJmaWxlOi8vL0c6LyVFNSU4OSU4RCVFNyVBQiVBRiVFOSVBMSVCOSVFNyU5QiVBRS8lRTUlODclQUYlRTclOUIlOUIvb3BlcmF0aW9uc01hbmFnZW1lbnQvdml0ZS9wbHVnaW5zL2luZGV4LmpzXCI7aW1wb3J0IHZ1ZSBmcm9tICdAdml0ZWpzL3BsdWdpbi12dWUnXHJcblxyXG5pbXBvcnQgY3JlYXRlQXV0b0ltcG9ydCBmcm9tICcuL2F1dG8taW1wb3J0J1xyXG5pbXBvcnQgY3JlYXRlU3ZnSWNvbiBmcm9tICcuL3N2Zy1pY29uJ1xyXG5pbXBvcnQgY3JlYXRlQ29tcHJlc3Npb24gZnJvbSAnLi9jb21wcmVzc2lvbidcclxuaW1wb3J0IGNyZWF0ZVNldHVwRXh0ZW5kIGZyb20gJy4vc2V0dXAtZXh0ZW5kJ1xyXG5pbXBvcnQgY3JlYXRlQ29kZUluc3BlY3RvciBmcm9tICcuL2NvZGUtaW5zcGVjdG9yJ1xyXG5cclxuZXhwb3J0IGRlZmF1bHQgZnVuY3Rpb24gY3JlYXRlVml0ZVBsdWdpbnModml0ZUVudiwgaXNCdWlsZCA9IGZhbHNlKSB7XHJcbiAgY29uc3Qgdml0ZVBsdWdpbnMgPSBbdnVlKCldXHJcbiAgdml0ZVBsdWdpbnMucHVzaChjcmVhdGVBdXRvSW1wb3J0KCkpXHJcbiAgdml0ZVBsdWdpbnMucHVzaChjcmVhdGVTZXR1cEV4dGVuZCgpKVxyXG4gIHZpdGVQbHVnaW5zLnB1c2goY3JlYXRlU3ZnSWNvbihpc0J1aWxkKSlcclxuICAvLyBcdTRFQzVcdTU3MjhcdTVGMDBcdTUzRDFcdTczQUZcdTU4ODNcdTU0MkZcdTc1MjggY29kZS1pbnNwZWN0b3JcdUZGMDhcdTYzMDlcdTRGNEYgQWx0L09wdGlvbiArIFx1NzBCOVx1NTFGQlx1NTE0M1x1N0QyMFx1NTNFRlx1OERGM1x1OEY2Q1x1NkU5MFx1NzgwMVx1RkYwOVxyXG4gICFpc0J1aWxkICYmIHZpdGVQbHVnaW5zLnB1c2goY3JlYXRlQ29kZUluc3BlY3RvcigpKVxyXG4gIGlzQnVpbGQgJiYgdml0ZVBsdWdpbnMucHVzaCguLi5jcmVhdGVDb21wcmVzc2lvbih2aXRlRW52KSlcclxuICByZXR1cm4gdml0ZVBsdWdpbnNcclxufVxyXG4iLCAiY29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2Rpcm5hbWUgPSBcIkc6XFxcXFx1NTI0RFx1N0FFRlx1OTg3OVx1NzZFRVxcXFxcdTUxRUZcdTc2REJcXFxcb3BlcmF0aW9uc01hbmFnZW1lbnRcXFxcdml0ZVxcXFxwbHVnaW5zXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ZpbGVuYW1lID0gXCJHOlxcXFxcdTUyNERcdTdBRUZcdTk4NzlcdTc2RUVcXFxcXHU1MUVGXHU3NkRCXFxcXG9wZXJhdGlvbnNNYW5hZ2VtZW50XFxcXHZpdGVcXFxccGx1Z2luc1xcXFxhdXRvLWltcG9ydC5qc1wiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9pbXBvcnRfbWV0YV91cmwgPSBcImZpbGU6Ly8vRzovJUU1JTg5JThEJUU3JUFCJUFGJUU5JUExJUI5JUU3JTlCJUFFLyVFNSU4NyVBRiVFNyU5QiU5Qi9vcGVyYXRpb25zTWFuYWdlbWVudC92aXRlL3BsdWdpbnMvYXV0by1pbXBvcnQuanNcIjtpbXBvcnQgYXV0b0ltcG9ydCBmcm9tICd1bnBsdWdpbi1hdXRvLWltcG9ydC92aXRlJ1xyXG5cclxuZXhwb3J0IGRlZmF1bHQgZnVuY3Rpb24gY3JlYXRlQXV0b0ltcG9ydCgpIHtcclxuICByZXR1cm4gYXV0b0ltcG9ydCh7XHJcbiAgICBpbXBvcnRzOiBbXHJcbiAgICAgICd2dWUnLFxyXG4gICAgICAndnVlLXJvdXRlcicsXHJcbiAgICAgICdwaW5pYSdcclxuICAgIF0sXHJcbiAgICBkdHM6IGZhbHNlXHJcbiAgfSlcclxufVxyXG4iLCAiY29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2Rpcm5hbWUgPSBcIkc6XFxcXFx1NTI0RFx1N0FFRlx1OTg3OVx1NzZFRVxcXFxcdTUxRUZcdTc2REJcXFxcb3BlcmF0aW9uc01hbmFnZW1lbnRcXFxcdml0ZVxcXFxwbHVnaW5zXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ZpbGVuYW1lID0gXCJHOlxcXFxcdTUyNERcdTdBRUZcdTk4NzlcdTc2RUVcXFxcXHU1MUVGXHU3NkRCXFxcXG9wZXJhdGlvbnNNYW5hZ2VtZW50XFxcXHZpdGVcXFxccGx1Z2luc1xcXFxzdmctaWNvbi5qc1wiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9pbXBvcnRfbWV0YV91cmwgPSBcImZpbGU6Ly8vRzovJUU1JTg5JThEJUU3JUFCJUFGJUU5JUExJUI5JUU3JTlCJUFFLyVFNSU4NyVBRiVFNyU5QiU5Qi9vcGVyYXRpb25zTWFuYWdlbWVudC92aXRlL3BsdWdpbnMvc3ZnLWljb24uanNcIjtpbXBvcnQgeyBjcmVhdGVTdmdJY29uc1BsdWdpbiB9IGZyb20gJ3ZpdGUtcGx1Z2luLXN2Zy1pY29ucydcclxuaW1wb3J0IHBhdGggZnJvbSAncGF0aCdcclxuXHJcbmV4cG9ydCBkZWZhdWx0IGZ1bmN0aW9uIGNyZWF0ZVN2Z0ljb24oaXNCdWlsZCkge1xyXG4gIHJldHVybiBjcmVhdGVTdmdJY29uc1BsdWdpbih7XHJcbiAgICBpY29uRGlyczogW3BhdGgucmVzb2x2ZShwcm9jZXNzLmN3ZCgpLCAnc3JjL2Fzc2V0cy9pY29ucy9zdmcnKV0sXHJcbiAgICBzeW1ib2xJZDogJ2ljb24tW2Rpcl0tW25hbWVdJyxcclxuICAgIHN2Z29PcHRpb25zOiBpc0J1aWxkXHJcbiAgfSlcclxufVxyXG4iLCAiY29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2Rpcm5hbWUgPSBcIkc6XFxcXFx1NTI0RFx1N0FFRlx1OTg3OVx1NzZFRVxcXFxcdTUxRUZcdTc2REJcXFxcb3BlcmF0aW9uc01hbmFnZW1lbnRcXFxcdml0ZVxcXFxwbHVnaW5zXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ZpbGVuYW1lID0gXCJHOlxcXFxcdTUyNERcdTdBRUZcdTk4NzlcdTc2RUVcXFxcXHU1MUVGXHU3NkRCXFxcXG9wZXJhdGlvbnNNYW5hZ2VtZW50XFxcXHZpdGVcXFxccGx1Z2luc1xcXFxjb21wcmVzc2lvbi5qc1wiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9pbXBvcnRfbWV0YV91cmwgPSBcImZpbGU6Ly8vRzovJUU1JTg5JThEJUU3JUFCJUFGJUU5JUExJUI5JUU3JTlCJUFFLyVFNSU4NyVBRiVFNyU5QiU5Qi9vcGVyYXRpb25zTWFuYWdlbWVudC92aXRlL3BsdWdpbnMvY29tcHJlc3Npb24uanNcIjtpbXBvcnQgY29tcHJlc3Npb24gZnJvbSAndml0ZS1wbHVnaW4tY29tcHJlc3Npb24nXHJcblxyXG5leHBvcnQgZGVmYXVsdCBmdW5jdGlvbiBjcmVhdGVDb21wcmVzc2lvbihlbnYpIHtcclxuICBjb25zdCB7IFZJVEVfQlVJTERfQ09NUFJFU1MgfSA9IGVudlxyXG4gIGNvbnN0IHBsdWdpbiA9IFtdXHJcbiAgaWYgKFZJVEVfQlVJTERfQ09NUFJFU1MpIHtcclxuICAgIGNvbnN0IGNvbXByZXNzTGlzdCA9IFZJVEVfQlVJTERfQ09NUFJFU1Muc3BsaXQoJywnKVxyXG4gICAgaWYgKGNvbXByZXNzTGlzdC5pbmNsdWRlcygnZ3ppcCcpKSB7XHJcbiAgICAgIC8vIGh0dHA6Ly9kb2MucnVveWkudmlwL3J1b3lpLXZ1ZS9vdGhlci9mYXEuaHRtbCNcdTRGN0ZcdTc1MjhnemlwXHU4OUUzXHU1MzhCXHU3RjI5XHU5NzU5XHU2MDAxXHU2NTg3XHU0RUY2XHJcbiAgICAgIHBsdWdpbi5wdXNoKFxyXG4gICAgICAgIGNvbXByZXNzaW9uKHtcclxuICAgICAgICAgIGV4dDogJy5neicsXHJcbiAgICAgICAgICBkZWxldGVPcmlnaW5GaWxlOiBmYWxzZVxyXG4gICAgICAgIH0pXHJcbiAgICAgIClcclxuICAgIH1cclxuICAgIGlmIChjb21wcmVzc0xpc3QuaW5jbHVkZXMoJ2Jyb3RsaScpKSB7XHJcbiAgICAgIHBsdWdpbi5wdXNoKFxyXG4gICAgICAgIGNvbXByZXNzaW9uKHtcclxuICAgICAgICAgIGV4dDogJy5icicsXHJcbiAgICAgICAgICBhbGdvcml0aG06ICdicm90bGlDb21wcmVzcycsXHJcbiAgICAgICAgICBkZWxldGVPcmlnaW5GaWxlOiBmYWxzZVxyXG4gICAgICAgIH0pXHJcbiAgICAgIClcclxuICAgIH1cclxuICB9XHJcbiAgcmV0dXJuIHBsdWdpblxyXG59XHJcbiIsICJjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZGlybmFtZSA9IFwiRzpcXFxcXHU1MjREXHU3QUVGXHU5ODc5XHU3NkVFXFxcXFx1NTFFRlx1NzZEQlxcXFxvcGVyYXRpb25zTWFuYWdlbWVudFxcXFx2aXRlXFxcXHBsdWdpbnNcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZmlsZW5hbWUgPSBcIkc6XFxcXFx1NTI0RFx1N0FFRlx1OTg3OVx1NzZFRVxcXFxcdTUxRUZcdTc2REJcXFxcb3BlcmF0aW9uc01hbmFnZW1lbnRcXFxcdml0ZVxcXFxwbHVnaW5zXFxcXHNldHVwLWV4dGVuZC5qc1wiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9pbXBvcnRfbWV0YV91cmwgPSBcImZpbGU6Ly8vRzovJUU1JTg5JThEJUU3JUFCJUFGJUU5JUExJUI5JUU3JTlCJUFFLyVFNSU4NyVBRiVFNyU5QiU5Qi9vcGVyYXRpb25zTWFuYWdlbWVudC92aXRlL3BsdWdpbnMvc2V0dXAtZXh0ZW5kLmpzXCI7aW1wb3J0IHNldHVwRXh0ZW5kIGZyb20gJ3VucGx1Z2luLXZ1ZS1zZXR1cC1leHRlbmQtcGx1cy92aXRlJ1xyXG5cclxuZXhwb3J0IGRlZmF1bHQgZnVuY3Rpb24gY3JlYXRlU2V0dXBFeHRlbmQoKSB7XHJcbiAgcmV0dXJuIHNldHVwRXh0ZW5kKHt9KVxyXG59XHJcbiIsICJjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZGlybmFtZSA9IFwiRzpcXFxcXHU1MjREXHU3QUVGXHU5ODc5XHU3NkVFXFxcXFx1NTFFRlx1NzZEQlxcXFxvcGVyYXRpb25zTWFuYWdlbWVudFxcXFx2aXRlXFxcXHBsdWdpbnNcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZmlsZW5hbWUgPSBcIkc6XFxcXFx1NTI0RFx1N0FFRlx1OTg3OVx1NzZFRVxcXFxcdTUxRUZcdTc2REJcXFxcb3BlcmF0aW9uc01hbmFnZW1lbnRcXFxcdml0ZVxcXFxwbHVnaW5zXFxcXGNvZGUtaW5zcGVjdG9yLmpzXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ltcG9ydF9tZXRhX3VybCA9IFwiZmlsZTovLy9HOi8lRTUlODklOEQlRTclQUIlQUYlRTklQTElQjklRTclOUIlQUUvJUU1JTg3JUFGJUU3JTlCJTlCL29wZXJhdGlvbnNNYW5hZ2VtZW50L3ZpdGUvcGx1Z2lucy9jb2RlLWluc3BlY3Rvci5qc1wiO2ltcG9ydCB7IGNvZGVJbnNwZWN0b3JQbHVnaW4gfSBmcm9tICdjb2RlLWluc3BlY3Rvci1wbHVnaW4nXHJcblxyXG4vLyBcdTUyMUJcdTVFRkEgY29kZS1pbnNwZWN0b3IgXHU2M0QyXHU0RUY2XHU5MTREXHU3RjZFXHJcbi8vIFx1NjMwOVx1NEY0Rlx1N0VDNFx1NTQwOFx1OTUyRVx1NzBCOVx1NTFGQlx1OTg3NVx1OTc2Mlx1NTE0M1x1N0QyMFx1RkYwQ1x1NTNFRlx1ODFFQVx1NTJBOFx1NjI1M1x1NUYwMCBJREUgXHU1RTc2XHU1QjlBXHU0RjREXHU1MjMwXHU1QkY5XHU1RTk0XHU2RTkwXHU3ODAxXHU0RjREXHU3RjZFXHJcbmV4cG9ydCBkZWZhdWx0IGZ1bmN0aW9uIGNyZWF0ZUNvZGVJbnNwZWN0b3IoKSB7XHJcbiAgcmV0dXJuIGNvZGVJbnNwZWN0b3JQbHVnaW4oe1xyXG4gICAgYnVuZGxlcjogJ3ZpdGUnLFxyXG4gICAgLy8gXHU1RkVCXHU2Mzc3XHU5NTJFXHU5MTREXHU3RjZFXHVGRjFBXHU2MzA5XHU0RjRGIE9wdGlvbihNYWMpIC8gQWx0KFdpbmRvd3MpICsgXHU3MEI5XHU1MUZCXHU1MTQzXHU3RDIwXHJcbiAgICBob3RLZXlzOiBbJ2FsdEtleSddLFxyXG4gICAgLy8gXHU2NjJGXHU1NDI2XHU1NzI4XHU2M0E3XHU1MjM2XHU1M0YwXHU2MjUzXHU1MzcwXHU2M0QwXHU3OTNBXHJcbiAgICBzaG93U3dpdGNoOiB0cnVlXHJcbiAgfSlcclxufVxyXG4iXSwKICAibWFwcGluZ3MiOiAiO0FBQXVVLFNBQVMsY0FBYyxlQUFlO0FBQzdXLE9BQU9BLFdBQVU7OztBQ0RxVixPQUFPLFNBQVM7OztBQ0FKLE9BQU8sZ0JBQWdCO0FBRTFYLFNBQVIsbUJBQW9DO0FBQ3pDLFNBQU8sV0FBVztBQUFBLElBQ2hCLFNBQVM7QUFBQSxNQUNQO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxJQUNGO0FBQUEsSUFDQSxLQUFLO0FBQUEsRUFDUCxDQUFDO0FBQ0g7OztBQ1g0VyxTQUFTLDRCQUE0QjtBQUNqWixPQUFPLFVBQVU7QUFFRixTQUFSLGNBQStCLFNBQVM7QUFDN0MsU0FBTyxxQkFBcUI7QUFBQSxJQUMxQixVQUFVLENBQUMsS0FBSyxRQUFRLFFBQVEsSUFBSSxHQUFHLHNCQUFzQixDQUFDO0FBQUEsSUFDOUQsVUFBVTtBQUFBLElBQ1YsYUFBYTtBQUFBLEVBQ2YsQ0FBQztBQUNIOzs7QUNUa1gsT0FBTyxpQkFBaUI7QUFFM1gsU0FBUixrQkFBbUMsS0FBSztBQUM3QyxRQUFNLEVBQUUsb0JBQW9CLElBQUk7QUFDaEMsUUFBTSxTQUFTLENBQUM7QUFDaEIsTUFBSSxxQkFBcUI7QUFDdkIsVUFBTSxlQUFlLG9CQUFvQixNQUFNLEdBQUc7QUFDbEQsUUFBSSxhQUFhLFNBQVMsTUFBTSxHQUFHO0FBRWpDLGFBQU87QUFBQSxRQUNMLFlBQVk7QUFBQSxVQUNWLEtBQUs7QUFBQSxVQUNMLGtCQUFrQjtBQUFBLFFBQ3BCLENBQUM7QUFBQSxNQUNIO0FBQUEsSUFDRjtBQUNBLFFBQUksYUFBYSxTQUFTLFFBQVEsR0FBRztBQUNuQyxhQUFPO0FBQUEsUUFDTCxZQUFZO0FBQUEsVUFDVixLQUFLO0FBQUEsVUFDTCxXQUFXO0FBQUEsVUFDWCxrQkFBa0I7QUFBQSxRQUNwQixDQUFDO0FBQUEsTUFDSDtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBQ0EsU0FBTztBQUNUOzs7QUMzQm9YLE9BQU8saUJBQWlCO0FBRTdYLFNBQVIsb0JBQXFDO0FBQzFDLFNBQU8sWUFBWSxDQUFDLENBQUM7QUFDdkI7OztBQ0p3WCxTQUFTLDJCQUEyQjtBQUk3WSxTQUFSLHNCQUF1QztBQUM1QyxTQUFPLG9CQUFvQjtBQUFBLElBQ3pCLFNBQVM7QUFBQTtBQUFBLElBRVQsU0FBUyxDQUFDLFFBQVE7QUFBQTtBQUFBLElBRWxCLFlBQVk7QUFBQSxFQUNkLENBQUM7QUFDSDs7O0FMSmUsU0FBUixrQkFBbUMsU0FBUyxVQUFVLE9BQU87QUFDbEUsUUFBTSxjQUFjLENBQUMsSUFBSSxDQUFDO0FBQzFCLGNBQVksS0FBSyxpQkFBaUIsQ0FBQztBQUNuQyxjQUFZLEtBQUssa0JBQWtCLENBQUM7QUFDcEMsY0FBWSxLQUFLLGNBQWMsT0FBTyxDQUFDO0FBRXZDLEdBQUMsV0FBVyxZQUFZLEtBQUssb0JBQW9CLENBQUM7QUFDbEQsYUFBVyxZQUFZLEtBQUssR0FBRyxrQkFBa0IsT0FBTyxDQUFDO0FBQ3pELFNBQU87QUFDVDs7O0FEZEEsT0FBTyxjQUFjO0FBSHJCLElBQU0sbUNBQW1DO0FBTXpDLElBQU0sVUFBVTtBQUloQixJQUFPLHNCQUFRLGFBQWEsQ0FBQyxFQUFFLE1BQU0sUUFBUSxNQUFNO0FBQ2pELFFBQU0sTUFBTSxRQUFRLE1BQU0sUUFBUSxJQUFJLENBQUM7QUFDdkMsUUFBTSxFQUFFLGFBQWEsSUFBSTtBQUN6QixTQUFPO0FBQUE7QUFBQTtBQUFBO0FBQUEsSUFJTCxNQUFNLGlCQUFpQixlQUFlLE1BQU07QUFBQSxJQUM1QyxTQUFTO0FBQUEsTUFDUCxHQUFHLGtCQUFrQixLQUFLLFlBQVksT0FBTztBQUFBLE1BQzdDLFNBQVM7QUFBQTtBQUFBLElBQ1g7QUFBQSxJQUNBLFNBQVM7QUFBQTtBQUFBLE1BRVAsT0FBTztBQUFBO0FBQUEsUUFFTCxLQUFLQyxNQUFLLFFBQVEsa0NBQVcsSUFBSTtBQUFBO0FBQUEsUUFFakMsS0FBS0EsTUFBSyxRQUFRLGtDQUFXLE9BQU87QUFBQSxNQUN0QztBQUFBO0FBQUEsTUFFQSxZQUFZLENBQUMsUUFBUSxPQUFPLE9BQU8sUUFBUSxRQUFRLFNBQVMsTUFBTTtBQUFBLElBQ3BFO0FBQUE7QUFBQSxJQUVBLGNBQWM7QUFBQSxNQUNaLFNBQVM7QUFBQSxRQUNQO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQTtBQUFBLElBRUEsT0FBTztBQUFBO0FBQUEsTUFFTCxXQUFXLFlBQVksVUFBVSxRQUFRO0FBQUEsTUFDekMsUUFBUTtBQUFBLE1BQ1IsV0FBVztBQUFBLE1BQ1gsdUJBQXVCO0FBQUEsTUFDdkIsZUFBZTtBQUFBLFFBQ2IsUUFBUTtBQUFBLFVBQ04sZ0JBQWdCO0FBQUEsVUFDaEIsZ0JBQWdCO0FBQUEsVUFDaEIsZ0JBQWdCO0FBQUEsUUFDbEI7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsSUFvQkEsUUFBUTtBQUFBLE1BQ1YsTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLE1BQ04sT0FBTztBQUFBO0FBQUEsUUFFTCxRQUFRO0FBQUEsVUFDTixRQUFRO0FBQUEsVUFDUixjQUFjO0FBQUEsVUFDZCxTQUFTLENBQUMsTUFBTSxFQUFFLFFBQVEsVUFBVSxNQUFNO0FBQUE7QUFBQSxVQUMxQyxRQUFRO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxRQU9WO0FBQUE7QUFBQSxRQUVBLHNCQUFzQjtBQUFBLFVBQ3BCLFFBQVE7QUFBQSxVQUNSLGNBQWM7QUFBQSxRQUNoQjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFDSSxLQUFLO0FBQUEsTUFDSCxTQUFTO0FBQUEsUUFDUCxTQUFTO0FBQUEsVUFDUDtBQUFBLFlBQ0UsZUFBZTtBQUFBLFlBQ2YsUUFBUTtBQUFBLGNBQ04sU0FBUyxDQUFDLFdBQVc7QUFDbkIsb0JBQUksT0FBTyxTQUFTLFdBQVc7QUFDN0IseUJBQU8sT0FBTztBQUFBLGdCQUNoQjtBQUFBLGNBQ0Y7QUFBQSxZQUNGO0FBQUEsVUFDRjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFDRixDQUFDOyIsCiAgIm5hbWVzIjogWyJwYXRoIiwgInBhdGgiXQp9Cg==
