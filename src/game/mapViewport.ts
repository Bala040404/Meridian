export interface MapTransform {
  zoom: number;
  tx: number;
  ty: number;
}

export const MAP_MIN_ZOOM = 1;
export const MAP_MAX_ZOOM = 5;
export const MAP_ZOOM_FACTOR = 1.5;

export function clampTransform(
  transform: MapTransform,
  width: number,
  height: number
): MapTransform {
  const zoom = Math.min(MAP_MAX_ZOOM, Math.max(MAP_MIN_ZOOM, transform.zoom));
  if (zoom <= 1.001) {
    return { zoom: 1, tx: 0, ty: 0 };
  }
  const minTx = width * (1 - zoom);
  const minTy = height * (1 - zoom);
  return {
    zoom,
    tx: Math.min(0, Math.max(minTx, transform.tx)),
    ty: Math.min(0, Math.max(minTy, transform.ty)),
  };
}

export function zoomAroundPoint(
  current: MapTransform,
  nextZoom: number,
  pivotX: number,
  pivotY: number,
  width: number,
  height: number
): MapTransform {
  const clampedZoom = Math.min(MAP_MAX_ZOOM, Math.max(MAP_MIN_ZOOM, nextZoom));
  if (clampedZoom <= 1.001) {
    return { zoom: 1, tx: 0, ty: 0 };
  }
  const worldX = (pivotX - current.tx) / current.zoom;
  const worldY = (pivotY - current.ty) / current.zoom;
  const tx = pivotX - worldX * clampedZoom;
  const ty = pivotY - worldY * clampedZoom;
  return clampTransform({ zoom: clampedZoom, tx, ty }, width, height);
}

export function panTransform(
  current: MapTransform,
  dx: number,
  dy: number,
  width: number,
  height: number
): MapTransform {
  return clampTransform(
    {
      zoom: current.zoom,
      tx: current.tx + dx,
      ty: current.ty + dy,
    },
    width,
    height
  );
}
