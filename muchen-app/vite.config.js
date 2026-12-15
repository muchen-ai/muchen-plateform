import { loadEnv } from 'vite';
import uni from '@dcloudio/vite-plugin-uni';
import path from 'path';
import fs from 'node:fs';
// import viteCompression from 'vite-plugin-compression';
import uniReadPagesV3Plugin from './sheep/router/utils/uni-read-pages-v3';
import mpliveMainfestPlugin from './sheep/libs/mplive-manifest-plugin';

function createMpVueAliases() {
	const vaporVueRoot = path.resolve(__dirname, './node_modules/@dcloudio/uni-cli-shared/lib/vapor/@vue');
	return [
		{ find: /^vue$/, replacement: path.resolve(vaporVueRoot, 'vue/dist/vue.runtime.esm-bundler.js') },
		{ find: /^@vue\/shared$/, replacement: path.resolve(vaporVueRoot, 'shared/dist/shared.esm-bundler.js') },
		{
			find: /^@vue\/reactivity$/,
			replacement: path.resolve(vaporVueRoot, 'reactivity/dist/reactivity.esm-bundler.js'),
		},
		{
			find: /^@vue\/runtime-core$/,
			replacement: path.resolve(vaporVueRoot, 'runtime-core/dist/runtime-core.esm-bundler.js'),
		},
		{
			find: /^@vue\/runtime-dom$/,
			replacement: path.resolve(vaporVueRoot, 'runtime-dom/dist/runtime-dom.esm-bundler.js'),
		},
		{
			find: /^@vue\/runtime-vapor$/,
			replacement: path.resolve(vaporVueRoot, 'runtime-vapor/dist/runtime-vapor.esm-bundler.js'),
		},
	];
}

// https://vitejs.dev/config/
const publicKeys = [
	'API_PATH', 'WEBSOCKET_PATH', 'STATIC_URL', 'UPLOAD_TYPE', 'TENANT_ID', 'FEEDBACK_ENABLED',
	'H5_URL', 'BASE_URL', 'TRIAL_BASE_URL', 'DEV_BASE_URL', 'ADMIN_ORIGIN',
];

export default ({ command, mode }) => {
	const local = command !== 'build' || process.env.MUCHEN_BUILD_TARGET === 'local';
	const env = loadEnv(local ? 'development' : mode, __dirname, 'MUCHEN_');
	if (local) {
		env.MUCHEN_BASE_URL = env.MUCHEN_TRIAL_BASE_URL = env.MUCHEN_DEV_BASE_URL;
	} else {
		env.MUCHEN_TRIAL_BASE_URL ||= env.MUCHEN_BASE_URL;
		env.MUCHEN_DEV_BASE_URL = env.MUCHEN_BASE_URL;
		for (const key of ['MUCHEN_BASE_URL', 'MUCHEN_TRIAL_BASE_URL', 'MUCHEN_H5_URL', 'MUCHEN_ADMIN_ORIGIN', 'MUCHEN_STATIC_URL']) {
			if (key === 'MUCHEN_STATIC_URL' && (!env[key] || env[key] === 'local')) continue;
			const url = URL.canParse(env[key]) ? new URL(env[key]) : null;
			if (!url || url.protocol !== 'https:' || url.username || url.password || url.search || url.hash ||
				/^(?:localhost\.?|127\..*|0\.0\.0\.0|\[::1\])$/.test(url.hostname)) {
				throw new Error(key + ' 必须配置为正式 HTTPS 地址');
			}
		}
		if (process.env.UNI_PLATFORM === 'mp-weixin') {
			const wx = JSON.parse(fs.readFileSync(path.resolve(__dirname, 'manifest.json'), 'utf8'))['mp-weixin'];
			if (!/^wx[0-9a-f]{16}$/i.test(wx.appid) || !wx.setting.urlCheck) {
				throw new Error('请设置 manifest.json 微信 AppID 并开启 urlCheck');
			}
		}
	}
	const define = Object.fromEntries(publicKeys.map((key) => [
		'import.meta.env.MUCHEN_' + key, JSON.stringify(env['MUCHEN_' + key] || ''),
	]));
	const isMp = process.env.UNI_PLATFORM && process.env.UNI_PLATFORM.startsWith('mp-');
	return {
		envPrefix: 'VITE_',
		define,
		resolve: {
			alias: isMp ? createMpVueAliases() : [],
		},
		plugins: [
			uni(),
			// viteCompression({
			// 	verbose: false
			// }),
			uniReadPagesV3Plugin({
				pagesJsonDir: path.resolve(__dirname, './pages.json'),
				includes: ['path', 'aliasPath', 'name', 'meta'],
			}),
			mpliveMainfestPlugin(env.MUCHEN_MPLIVE_ON)
		],
		server: {
			host: '127.0.0.1',
			strictPort: true,
			// open: true,
			port: Number(env.MUCHEN_DEV_PORT || 3000),
			hmr: {
				overlay: true,
			},
		},
	};
};
