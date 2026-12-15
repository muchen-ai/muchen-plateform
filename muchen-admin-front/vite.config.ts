import {resolve} from 'path'
import type {ConfigEnv, UserConfig} from 'vite'
import {loadEnv, normalizePath} from 'vite'
import {createVitePlugins} from './build/vite'
import {exclude, include} from "./build/vite/optimize"
// 当前执行node命令时文件夹的地址(工作目录)
const root = process.cwd()

// 路径查找
function pathResolve(dir: string) {
    return resolve(root, '.', dir)
}

// https://vitejs.dev/config/
export default ({command, mode}: ConfigEnv): UserConfig => {
    const env = loadEnv(mode, root)
    if (command === 'build' && (mode === 'prod' || mode === 'production')) {
        for (const key of ['VITE_BASE_URL', 'VITE_APP_H5_DOMAIN']) {
            const url = URL.canParse(env[key]) ? new URL(env[key]) : undefined
            if (!url || url.protocol !== 'https:' || url.username || url.password ||
                url.search || url.hash || /^(?:localhost\.?|127\..*|0\.0\.0\.0|\[::1\])$/.test(url.hostname)) {
                throw new Error(`${key} 必须配置为生产环境的 HTTPS 地址`)
            }
        }
        if (env.VITE_APP_CAPTCHA_ENABLE !== 'true' || env.VITE_DEV !== 'false') {
            throw new Error('生产环境必须启用验证码并关闭开发模式')
        }
        if (env.VITE_APP_DEFAULT_LOGIN_PASSWORD || env.VITE_APP_DEFAULT_LOGIN_USERNAME ||
            env.VITE_APP_API_ENCRYPT_ENABLE === 'true' || env.VITE_APP_API_ENCRYPT_REQUEST_KEY ||
            env.VITE_APP_API_ENCRYPT_RESPONSE_KEY) {
            throw new Error('禁止向生产前端注入登录凭据或加解密密钥')
        }
    }
    const variablesScssPath = normalizePath(pathResolve('src/styles/variables.scss'))
    return {
        base: env.VITE_BASE_PATH,
        root: root,
        // 服务端渲染
        server: {
            port: Number(env.VITE_PORT), // 端口号
            host: "127.0.0.1",
            strictPort: true,
            open: env.VITE_OPEN === 'true',
            // 本地跨域代理. 目前注释的原因：暂时没有用途，server 端已经支持跨域
            // proxy: {
            //   ['/admin-api']: {
            //     target: env.VITE_BASE_URL,
            //     ws: false,
            //     changeOrigin: true,
            //     rewrite: (path) => path.replace(new RegExp(`^/admin-api`), ''),
            //   },
            // },
        },
        // 项目使用的vite插件。 单独提取到build/vite/plugin中管理
        plugins: createVitePlugins(),
        css: {
            lightningcss: {
                // Preserve legacy star-hack declarations by stripping invalid syntax during minification.
                errorRecovery: true
            },
            preprocessorOptions: {
                scss: {
                    additionalData: (source: string, filename: string) => {
                        const normalizedFilename = normalizePath(filename)
                        // Windows 下更容易触发重复注入：定义或显式转导变量的文件，不能再次注入同一个
                        // `@use ... as *`，否则 Sass 会报 duplicate global variables。
                        if (
                            normalizedFilename.endsWith('/src/styles/variables.scss') ||
                            normalizedFilename.endsWith('/src/styles/global.module.scss')
                        ) {
                            return source
                        }
                        return `@use "${variablesScssPath}" as *;\n${source}`
                    },
                    api: 'modern-compiler'
                }
            }
        },
        resolve: {
            extensions: ['.mjs', '.js', '.ts', '.jsx', '.tsx', '.json', '.scss', '.css'],
            alias: [
                {
                    find: /\@\//,
                    replacement: `${pathResolve('src')}/`
                }
            ]
        },
        build: {
            minify: 'terser',
            outDir: env.VITE_OUT_DIR || 'dist',
            sourcemap: env.VITE_SOURCEMAP === 'true' ? 'inline' : false,
            // brotliSize: false,
            terserOptions: {
                compress: {
                    drop_debugger: env.VITE_DROP_DEBUGGER === 'true',
                    drop_console: env.VITE_DROP_CONSOLE === 'true'
                }
            },
            rollupOptions: {
                output: {
                    codeSplitting: {
                        groups: [
                            { name: 'echarts', test: /node_modules[\\/]echarts[\\/]/ },
                            { name: 'form-create', test: /node_modules[\\/]@form-create[\\/]element-ui[\\/]/ },
                            { name: 'form-designer', test: /node_modules[\\/]@form-create[\\/]designer[\\/]/ }
                        ]
                    }
                },
            },
        },
        optimizeDeps: {include, exclude}
    }
}
