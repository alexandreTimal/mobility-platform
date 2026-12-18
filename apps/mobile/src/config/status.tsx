import { createContext, type ReactNode, useContext } from 'react';

// Variables d'environnement manquantes ou invalides (liste vide = configuration correcte).
const MissingConfigContext = createContext<readonly string[]>([]);

export function MissingConfigProvider({ missing, children }: { missing: readonly string[]; children: ReactNode }) {
  return <MissingConfigContext.Provider value={missing}>{children}</MissingConfigContext.Provider>;
}

export function useMissingConfig(): readonly string[] {
  return useContext(MissingConfigContext);
}
