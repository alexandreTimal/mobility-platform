import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

// Le tsconfig de Next laisse le JSX en « preserve » : le plugin React le transforme pour Vitest.
// L'environnement reste « node » par défaut ; les tests de composants déclarent « @vitest-environment jsdom ».
export default defineConfig({
  plugins: [react()],
  test: { setupFiles: ['./vitest.setup.ts'] },
});
