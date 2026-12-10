import { useEffect, useLayoutEffect } from 'react';

export const useHostLayoutEffect = typeof globalThis.HTMLElement === 'undefined' ? useEffect : useLayoutEffect;
