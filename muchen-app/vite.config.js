import { loadEnv } from 'vite';
import uni from '@dcloudio/vite-plugin-uni';
import path from 'path';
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
export default (command, mode) => {
	const env = loadEnv(mode, __dirname, 'MUCHEN_');
	const isMp = process.env.UNI_PLATFORM && process.env.UNI_PLATFORM.startsWith('mp-');
	return {
		envPrefix: "MUCHEN_",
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
			host: true,
			// open: true,
			port: env.MUCHEN_DEV_PORT,
			hmr: {
				overlay: true,
			},
		},
	};
};
