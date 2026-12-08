import { defineConfig } from "vite"
import vinext from "vinext"
import { cloudflare } from "@cloudflare/vite-plugin"

import { platformWorker } from "./cloudflare.config"

export default defineConfig({
  plugins: [
    vinext(),
    cloudflare({
      viteEnvironment: {
        name: "rsc",
        childEnvironments: ["ssr"],
      },
      // The platform Worker (Realtime Durable Object, queue consumer,
      // cron handler) builds alongside the app Worker.
      auxiliaryWorkers: [{ config: platformWorker }],
    }),
  ],
})
