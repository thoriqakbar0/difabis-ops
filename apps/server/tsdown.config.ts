import { defineConfig } from "tsdown";

export default defineConfig({
  entry: "./src/index.ts",
  format: "esm",
  outDir: "./dist",
  clean: true,
  deps: {
    neverBundle: ["cloudflare:workers"],
    alwaysBundle: [/@kastuli\/.*/],
    onlyBundle: false,
  },
});
