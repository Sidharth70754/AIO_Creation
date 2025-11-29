import type { LatLngLiteral } from 'leaflet';

export type AOIGeometryType = 'point' | 'line' | 'polygon' | 'rectangle';

export interface BaseAOI {
  id: string;
  name: string;
  createdAt: string;
}

export interface PointAOI extends BaseAOI {
  type: 'point';
  coordinates: LatLngLiteral;
}

export interface LineAOI extends BaseAOI {
  type: 'line';
  coordinates: LatLngLiteral[];
}

export interface PolygonAOI extends BaseAOI {
  type: 'polygon' | 'rectangle';
  coordinates: LatLngLiteral[];
}

export type AOI = PointAOI | LineAOI | PolygonAOI;


