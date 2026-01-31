/**
 * Sherpa React context.
 */

import { createContext } from 'react';
import type { SherpaContextValue } from './types.js';

/**
 * React context for Sherpa.
 */
export const SherpaContext = createContext<SherpaContextValue | null>(null);
