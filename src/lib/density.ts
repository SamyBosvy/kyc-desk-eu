// Table density: compact fits long queues on one screen. Remembered per browser.
export type Density = 'comfortable' | 'compact';
export function readDensity(): Density { try { return localStorage.getItem('kyc-density') === 'compact' ? 'compact' : 'comfortable'; } catch { return 'comfortable'; } }
export function applyDensity(d: Density) { document.documentElement.classList.toggle('density-compact', d === 'compact'); }
export function saveDensity(d: Density) { try { localStorage.setItem('kyc-density', d); } catch { /* storage unavailable */ } applyDensity(d); }
