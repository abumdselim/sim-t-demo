import eslint from "@eslint/js"
import { defineConfig, globalIgnores } from "eslint/config"
import globals from "globals"
import reactHooks from "eslint-plugin-react-hooks"
import jsxA11y from "eslint-plugin-jsx-a11y"
import tseslint from "typescript-eslint"
import prettier from "eslint-config-prettier"

/**
 * Standby.im ESLint — flat config, Workers/vinext toolchain.
 *
 * The Next.js-specific ESLint plugin requires the `next` package,
 * which this project does not ship (vinext implements the Next 16 API
 * surface on Vite). These rules cover the same ground for our code:
 * TypeScript, React hooks correctness, and WCAG-relevant JSX a11y.
 */
export default defineConfig([
  globalIgnores([
    "node_modules/**",
    ".next/**",
    ".vinext/**",
    ".cloudflare/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "skills/**",
    "upload/**",
    "download/**",
  ]),
  eslint.configs.recommended,
  ...tseslint.configs.recommended,
  reactHooks.configs.flat["recommended-latest"],
  jsxA11y.flatConfigs.recommended,
  // App code: React 19 (browser globals). Route handlers and other
  // server files run on workerd, whose console/crypto fetch globals
  // are a superset of the browser set.
  {
    files: ["src/**/*.{ts,tsx}"],
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.worker,
      },
    },
  },
  // The platform worker is a plain workerd module (no DOM globals).
  {
    files: ["src/worker/**/*.ts"],
    languageOptions: {
      globals: { ...globals.worker },
    },
  },
  // Dev scripts run in Node.
  {
    files: ["scripts/**/*.mjs"],
    languageOptions: {
      globals: { ...globals.node },
    },
  },
  prettier,
  {
    rules: {
      // Drizzle where-clauses and JSX conditionals legitimately read
      // as expressions-without-effects; require a comment instead.
      "@typescript-eslint/no-unused-expressions": [
        "error",
        { allowShortCircuit: true, allowTernary: true },
      ],
    },
  },
])
