import {build} from 'esbuild';
await build({entryPoints:['src/world.mjs'],bundle:true,minify:true,format:'esm',platform:'browser',target:['es2022'],outfile:'public/world.bundle.js',logLevel:'info'});
