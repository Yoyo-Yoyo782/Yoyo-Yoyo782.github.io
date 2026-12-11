import { defineConfig } from 'vite'
import type { Plugin } from 'vite'
import react from '@vitejs/plugin-react'

/**
 * 构建结束后把 JS/CSS 内联进 dist/index.html，
 * 并额外输出 standalone/maldives-blog.html。
 * 目的：双击以 file:// 打开时不再被 CORS 拦截 module 脚本，直接可看。
 *
 * 注意：Vite 自身在 build 结束时会重写 dist/index.html，
 * 因此内联必须放在其后的独立步骤（closeBundle）里做纯文本合并，
 * 并且只处理已经是最终形态的文件。
 */
const inlineSingleFile = (): Plugin => ({
  name: 'inline-single-file',
  apply: 'build',
  async closeBundle() {
    try {
      const mod = await import('./scripts/inline-build.mjs')
      await mod.inlineBuild()
    } catch (error) {
      // 不能只 warn：内联失败意味着 file:// 打不开（白屏 / 无样式），必须让构建以非零码退出
      this.error(`单文件内联失败：${String(error)}`)
    }
  },
})

export default defineConfig({
  // 相对路径：产物中不出现 /assets/... 这类绝对路径
  base: './',
  plugins: [react(), inlineSingleFile()],
  build: {
    // 单文件内联需要所有资源可控；关闭 modulepreload 的 crossorigin 提示
    target: 'es2019',
    cssCodeSplit: false,
    assetsInlineLimit: 0,
    rollupOptions: {
      output: {
        entryFileNames: 'assets/[name]-[hash].js',
        chunkFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash][extname]',
      },
    },
  },
})
