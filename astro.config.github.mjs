import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  site: "https://1304545941.github.io",
  base: "/personal-web-blog",
  srcDir: "./src-static",
  output: "static",
  integrations: [react()],
  vite: {
    define: {
      "import.meta.env.STATIC_SNAPSHOT": JSON.stringify("true"),
    },
    plugins: [tailwindcss()],
  },
});
