import { defineConfig, Plugin } from "vite";
import path from "path";

// Plugin to add .js extensions to relative imports in ESM output
function addExtensionsPlugin(): Plugin {
  return {
    name: "add-extensions",
    apply: "build",
    enforce: "post",
    generateBundle(_options, bundle) {
      for (const file of Object.values(bundle)) {
        if (file.type === "asset") continue;

        if (file.type === "chunk" && file.code) {
          // Add .js extension to relative imports that don't already have it
          file.code = file.code.replace(
            /from\s+(["'])(\.[^"']+?)\1/g,
            (match, quote, importPath) => {
              // Only add .js if it's a relative path and doesn't already have an extension
              if (
                (importPath.startsWith("./") || importPath.startsWith("../"))
                && !importPath.endsWith(".js")
                && !importPath.includes(".")
              ) {
                return `from ${quote}${importPath}.js${quote}`;
              }
              return match;
            },
          );
        }
      }
    },
  };
}

// Server build configuration
export default defineConfig({
  plugins: [addExtensionsPlugin()],
  build: {
    lib: {
      entry: path.resolve(__dirname, "server/node-build.ts"),
      name: "server",
      fileName: "production",
      formats: ["es"],
    },
    outDir: "dist/server",
    target: "node22",
    ssr: true,
    rollupOptions: {
      external: [
        // Node.js built-ins
        "fs",
        "path",
        "url",
        "http",
        "https",
        "os",
        "crypto",
        "stream",
        "util",
        "events",
        "buffer",
        "querystring",
        "child_process",
        // External dependencies that should not be bundled
        "express",
        "cors",
      ],
      output: {
        format: "es",
        entryFileNames: "[name].mjs",
      },
    },
    minify: false, // Keep readable for debugging
    sourcemap: true,
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./client"),
      "@shared": path.resolve(__dirname, "./shared"),
    },
  },
  define: {
    "process.env.NODE_ENV": '"production"',
  },
});
