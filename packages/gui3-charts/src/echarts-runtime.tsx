import { createContext, useContext, type ReactNode } from 'react';
import * as echartsNamespace from 'echarts';
import type { EChartsRuntime } from './types.js';

const ChartsEngineContext = createContext<EChartsRuntime | null>(null);

export interface ChartsEngineProviderProps {
  readonly engine: EChartsRuntime;
  readonly children: ReactNode;
}

export function ChartsEngineProvider({ engine, children }: ChartsEngineProviderProps) {
  return <ChartsEngineContext.Provider value={engine}>{children}</ChartsEngineContext.Provider>;
}

function normalizeEChartsModule(mod: unknown): EChartsRuntime | null {
  if (!mod || typeof mod !== 'object') return null;
  const candidate = mod as Record<string, unknown>;
  if (typeof candidate.init === 'function') {
    return candidate as unknown as EChartsRuntime;
  }
  if (candidate.default && typeof (candidate.default as Record<string, unknown>).init === 'function') {
    return candidate.default as unknown as EChartsRuntime;
  }
  return null;
}

export function resolveEChartsRuntime(
  explicitEngine?: EChartsRuntime | null,
  contextEngine?: EChartsRuntime | null,
  anchor?: Element | null
): EChartsRuntime {
  if (explicitEngine && typeof explicitEngine.init === 'function') {
    return explicitEngine;
  }
  if (contextEngine && typeof contextEngine.init === 'function') {
    return contextEngine;
  }
  const winEcharts = (anchor?.ownerDocument?.defaultView as unknown as { echarts?: EChartsRuntime } | undefined)?.echarts;
  if (winEcharts && typeof winEcharts.init === 'function') {
    return winEcharts;
  }
  const globalEcharts = (globalThis as unknown as { echarts?: EChartsRuntime }).echarts;
  if (globalEcharts && typeof globalEcharts.init === 'function') {
    return globalEcharts;
  }
  const imported = normalizeEChartsModule(echartsNamespace);
  if (imported) {
    return imported;
  }
  throw new Error('[@gui3/charts] Apache ECharts (`echarts`) peer runtime could not be resolved.');
}

export function useChartsEngine(explicitEngine?: EChartsRuntime): EChartsRuntime | null {
  const ctx = useContext(ChartsEngineContext);
  return explicitEngine ?? ctx;
}
