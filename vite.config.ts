import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

const htmlInputs = {
  main: path.resolve(__dirname, 'index.html'),
  products: path.resolve(__dirname, 'products.html'),
  product: path.resolve(__dirname, 'product.html'),
  cart: path.resolve(__dirname, 'cart.html'),
  checkout: path.resolve(__dirname, 'checkout.html'),
  admin: path.resolve(__dirname, 'admin.html'),
};

export default defineConfig(() => {
  return {
    plugins: [
      {
        name: 'copy-static-ecommerce-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) return;
          const distDir = path.resolve(__dirname, 'dist');
          if (!fs.existsSync(distDir)) return;

          const foldersToCopy = ['css', 'js', 'assets'];
          for (const folder of foldersToCopy) {
            const srcFolder = path.resolve(__dirname, folder);
            const destFolder = path.resolve(distDir, folder);
            if (fs.existsSync(srcFolder)) {
              fs.cpSync(srcFolder, destFolder, {recursive: true, force: true});
            }
          }

          const filesToCopy = ['favicon.svg', 'netlify.toml'];
          for (const file of filesToCopy) {
            const srcFile = path.resolve(__dirname, file);
            const destFile = path.resolve(distDir, file);
            if (fs.existsSync(srcFile)) {
              fs.copyFileSync(srcFile, destFile);
            }
          }
        },
      },
    ],
    build: {
      rollupOptions: {
        input: htmlInputs,
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
