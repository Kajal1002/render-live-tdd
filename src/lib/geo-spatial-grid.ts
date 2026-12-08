import { latLngToCell, gridDisk, cellToLatLng } from 'h3-js';

/**
 * Uber H3 Spatial Grid Indexer & In-Memory Geospatial Cache
 * Resolution Reference:
 * - Res 7: ~1.2 km radius (regional neighborhood grouping)
 * - Res 8: ~460m radius (standard urban transit catchment)
 * - Res 9: ~170m radius (hyper-local station entrance snapping)
 */

export interface CachedSpatialData<T> {
  data: T;
  timestamp: number;
}

class H3SpatialCache<T> {
  private cache = new Map<string, CachedSpatialData<T>>();
  private ttlMs: number;

  constructor(ttlMinutes = 120) {
    this.ttlMs = ttlMinutes * 60 * 1000;
  }

  get(cell: string): T | null {
    const entry = this.cache.get(cell);
    if (!entry) return null;
    if (Date.now() - entry.timestamp > this.ttlMs) {
      this.cache.delete(cell);
      return null;
    }
    return entry.data;
  }

  set(cell: string, data: T): void {
    // Keep cache bounded to maximum 1000 active cells to prevent memory growth
    if (this.cache.size >= 1000) {
      const oldestKey = this.cache.keys().next().value;
      if (oldestKey) this.cache.delete(oldestKey);
    }
    this.cache.set(cell, { data, timestamp: Date.now() });
  }

  clear(): void {
    this.cache.clear();
  }
}

/**
 * Global in-memory spatial caches for transit POIs
 */
export const transitSpatialCache = new H3SpatialCache<any>(120);

/**
 * Converts latitude and longitude into an Uber H3 Hexagonal Cell ID.
 */
export function getH3Cell(lat: number, lng: number, resolution: number = 8): string {
  try {
    return latLngToCell(lat, lng, resolution);
  } catch (err) {
    console.warn('H3 indexing error, using fallback bucket:', err);
    return `bucket_${lat.toFixed(3)}_${lng.toFixed(3)}`;
  }
}

/**
 * Generates concentric hexagonal rings of neighboring cells around an H3 cell.
 */
export function getH3Neighborhood(cell: string, ringSize: number = 1): string[] {
  try {
    return gridDisk(cell, ringSize);
  } catch {
    return [cell];
  }
}

/**
 * Gets the center coordinates of an H3 cell.
 */
export function getH3Center(cell: string): [number, number] {
  try {
    return cellToLatLng(cell);
  } catch {
    return [0, 0];
  }
}
