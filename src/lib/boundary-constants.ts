export interface BoundarySlotConfig {
  dLat: number;
  dLng: number;
  yaw: number;
  pitch: number;
  fov: number;
  label: string;
}

export const BOUNDARY_SLOT_CONFIGS: BoundarySlotConfig[] = [
  { dLat: 0.00055, dLng: -0.00035, yaw: 110, pitch: 0, fov: 90, label: 'North-West Boundary Wall' },
  { dLat: 0.00045, dLng: 0.00055, yaw: 200, pitch: 0, fov: 88, label: 'North-East Boundary Wall' },
  { dLat: -0.00055, dLng: -0.00045, yaw: 35, pitch: 0, fov: 90, label: 'South-West Frontage Road' },
  { dLat: -0.00045, dLng: 0.00055, yaw: 290, pitch: 0, fov: 88, label: 'South-East Approach Road' },
  { dLat: -0.00025, dLng: 0.0002, yaw: 65, pitch: -4, fov: 80, label: 'Site Perimeter Ground View 1' },
  { dLat: 0.00025, dLng: -0.0002, yaw: 245, pitch: -4, fov: 80, label: 'Site Perimeter Ground View 2' },
];
