/**
 * Esri Wayback World Imagery Archive Release IDs by Year
 * Maps calendar years to verified Wayback WMTS Tile release indices (m)
 * Calibrated against true satellite sensor acquisition dates (WorldView, GeoEye, QuickBird)
 */
export const WAYBACK_YEAR_RELEASES: Record<number, { m: string; label: string; sensor?: string }> = {
  2026: { m: '22869', label: 'December 2025', sensor: 'WorldView-3 (0.31m High-Res)' },
  2025: { m: '22869', label: 'December 2025', sensor: 'WorldView-3 (0.31m High-Res)' },
  2024: { m: '20337', label: 'June 2023', sensor: 'WorldView-2 (0.46m Pan)' },
  2023: { m: '20337', label: 'June 2023', sensor: 'WorldView-2 (0.46m Pan)' },
  2022: { m: '47471', label: 'March 2022', sensor: 'WorldView-2 (0.46m Pan)' },
  2021: { m: '16749', label: 'April 2021', sensor: 'WorldView-2 (0.46m Pan)' },
  2020: { m: '20753', label: 'December 2019', sensor: 'WorldView-2 (0.46m Pan)' },
  2019: { m: '20753', label: 'December 2019', sensor: 'WorldView-2 (0.46m Pan)' },
  2018: { m: '11351', label: 'March 2017', sensor: 'GeoEye-1 (0.41m High-Res)' },
  2017: { m: '11351', label: 'March 2017', sensor: 'GeoEye-1 (0.41m High-Res)' },
  2016: { m: '14342', label: 'September 2016', sensor: 'WorldView-2 (0.46m Pan)' },
  2015: { m: '6984', label: 'March 2014', sensor: 'WorldView-2 (0.46m Pan)' },
  2014: { m: '6984', label: 'March 2014', sensor: 'WorldView-2 (0.46m Pan)' },
};
