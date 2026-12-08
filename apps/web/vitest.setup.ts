// Matchers DOM (toBeVisible, toHaveAccessibleName…) pour les tests de composants.
import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// Sans les globals Vitest, testing-library ne démonte pas les rendus tout seul.
afterEach(cleanup);
