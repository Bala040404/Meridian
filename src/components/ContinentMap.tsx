/*
 * Meridian — Geography Game & Study Atlas
 * Copyright (C) 2026 Balakumar
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program. If not, see <https://www.gnu.org/licenses/>.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { geoGraticule10, geoMercator, geoNaturalEarth1, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import type { FeatureCollection, Geometry } from 'geojson';
import { Minus, Plus, RotateCcw } from 'lucide-react';
import worldAtlas from 'world-atlas/countries-110m.json';
import indiaStatesGeo from '../data/india-states.json';
import tnDistrictsGeo from '../data/tamil-nadu-districts.json';
import type { Continent } from '../data/countries';
import { getIndianStateById } from '../data/india';
import {
  MAP_MAX_ZOOM,
  MAP_MIN_ZOOM,
  MAP_ZOOM_FACTOR,
  panTransform,
  zoomAroundPoint,
  type MapTransform,
} from '../game/mapViewport';

export type MapMode = 'world' | 'continent' | 'india' | 'tamil-nadu' | 'india-district';

interface ContinentMapProps {
  mode?: MapMode;
  continent?: Continent;
  stateId?: string;
  targetCountryId?: string;
  revealed?: boolean;
  targetName?: string;
  hideTarget?: boolean;
  wrongRegionId?: string | null;
  questionKey?: string;
  onSelectRegion?: (id: string, fallbackName?: string) => void;
  tall?: boolean;
}

const WIDTH = 640;
const HEIGHT = 330;

const STATE_DISTRICT_GEO_CACHE = new Map<string, FeatureCollection<Geometry>>([
  ['33', tnDistrictsGeo as unknown as FeatureCollection<Geometry>],
]);

interface ContinentViewport {
  rotate: [number, number, number];
  bounds: [[number, number], [number, number]];
}

const CONTINENT_VIEWPORTS: Record<Continent, ContinentViewport> = {
  Europe: {
    rotate: [-10, 0, 0],
    bounds: [
      [-24, 35],
      [34, 69],
    ],
  },
  Asia: {
    rotate: [-88, 0, 0],
    bounds: [
      [27, -9],
      [146, 54],
    ],
  },
  Africa: {
    rotate: [-18, 0, 0],
    bounds: [
      [-18, -35],
      [52, 37],
    ],
  },
  'North America': {
    rotate: [96, 0, 0],
    bounds: [
      [-140, 8],
      [-54, 70],
    ],
  },
  'South America': {
    rotate: [58, 0, 0],
    bounds: [
      [-82, -55],
      [-34, 13],
    ],
  },
  Oceania: {
    rotate: [-150, 0, 0],
    bounds: [
      [113, -47],
      [179, -2],
    ],
  },
};

export const ContinentMap: React.FC<ContinentMapProps> = ({
  mode = 'continent',
  continent = 'Asia',
  stateId = '33',
  targetCountryId = '',
  revealed = false,
  targetName,
  hideTarget = false,
  wrongRegionId = null,
  questionKey,
  onSelectRegion,
  tall = false,
}) => {
  const effectiveStateId = mode === 'tamil-nadu' ? '33' : stateId;
  const isDistrictMode = mode === 'tamil-nadu' || mode === 'india-district';

  const [transform, setTransform] = useState<MapTransform>({ zoom: 1, tx: 0, ty: 0 });
  const [loadedStateGeo, setLoadedStateGeo] = useState<{
    stateId: string;
    geo: FeatureCollection<Geometry>;
  } | null>(() => {
    const cached = STATE_DISTRICT_GEO_CACHE.get(effectiveStateId);
    return cached ? { stateId: effectiveStateId, geo: cached } : null;
  });
  const [geoError, setGeoError] = useState(false);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pointerDownPosRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const wasGestureRef = useRef(false);
  const lastPinchRef = useRef<{ dist: number; mx: number; my: number } | null>(null);

  const isInteractive = Boolean(onSelectRegion);

  // Reset zoom when map mode/continent/state changes, or on each new quiz question
  useEffect(() => {
    setTransform({ zoom: 1, tx: 0, ty: 0 });
  }, [mode, continent, effectiveStateId, questionKey]);

  useEffect(() => {
    if (!isInteractive && questionKey === undefined) {
      setTransform({ zoom: 1, tx: 0, ty: 0 });
    }
  }, [targetCountryId, isInteractive, questionKey]);

  // Load state district GeoJSON on demand and cache in memory
  useEffect(() => {
    if (!isDistrictMode) {
      setGeoError(false);
      return;
    }

    const cached = STATE_DISTRICT_GEO_CACHE.get(effectiveStateId);
    if (cached) {
      setLoadedStateGeo({ stateId: effectiveStateId, geo: cached });
      setGeoError(false);
      return;
    }

    let cancelled = false;
    setGeoError(false);

    fetch(`/india-districts/${effectiveStateId}.json`)
      .then((res) => {
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        return res.json() as Promise<FeatureCollection<Geometry>>;
      })
      .then((geo) => {
        STATE_DISTRICT_GEO_CACHE.set(effectiveStateId, geo);
        if (!cancelled) {
          setLoadedStateGeo({ stateId: effectiveStateId, geo });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setGeoError(true);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [isDistrictMode, effectiveStateId]);

  const activeDistrictGeo =
    isDistrictMode && loadedStateGeo?.stateId === effectiveStateId ? loadedStateGeo.geo : null;
  const isLoadingDistrictGeo = isDistrictMode && !activeDistrictGeo && !geoError;

  const {
    paths,
    targetPath,
    wrongPath,
    targetCentroid,
    targetArea,
    graticulePath,
    mapLabel,
  } = useMemo(() => {
    let geo: FeatureCollection<Geometry> | null = null;
    let projection: ReturnType<typeof geoNaturalEarth1> | null = null;
    let label = '';

    if (mode === 'india') {
      geo = indiaStatesGeo as unknown as FeatureCollection<Geometry>;
      projection = geoMercator().fitExtent(
        [
          [20, 14],
          [WIDTH - 20, HEIGHT - 14],
        ],
        geo
      );
      label = 'India · 28 States & UTs (MIT)';
    } else if (isDistrictMode) {
      const stateMeta = getIndianStateById(effectiveStateId);
      const stateLabel = stateMeta?.name ?? 'State';
      if (activeDistrictGeo) {
        geo = activeDistrictGeo;
        projection = geoMercator().fitExtent(
          [
            [24, 14],
            [WIDTH - 24, HEIGHT - 14],
          ],
          geo
        );
        const cnt = geo.features.length;
        label = `${stateLabel} · ${cnt} ${cnt === 1 ? 'District' : 'Districts'} (MIT)`;
      } else {
        label = `${stateLabel} Districts (MIT)`;
      }
    } else if (mode === 'world') {
      const topo = worldAtlas as unknown as Parameters<typeof feature>[0] & {
        objects: { countries: Parameters<typeof feature>[1] };
      };
      const rawGeo = feature(topo, topo.objects.countries) as unknown as FeatureCollection<Geometry>;
      geo = {
        ...rawGeo,
        features: rawGeo.features.filter((f) => String(f.id) !== '010'),
      };
      const worldBounds = {
        type: 'MultiPoint' as const,
        coordinates: [
          [-179, -56],
          [179, 82],
          [-179, 82],
          [179, -56],
        ],
      };
      projection = geoNaturalEarth1().fitExtent(
        [
          [10, 14],
          [WIDTH - 10, HEIGHT - 14],
        ],
        worldBounds
      );
      label = 'World Countries · Natural Earth';
    } else {
      const topo = worldAtlas as unknown as Parameters<typeof feature>[0] & {
        objects: { countries: Parameters<typeof feature>[1] };
      };
      geo = feature(topo, topo.objects.countries) as unknown as FeatureCollection<Geometry>;

      const viewport = CONTINENT_VIEWPORTS[continent];
      const boundsGeo = {
        type: 'MultiPoint' as const,
        coordinates: [
          viewport.bounds[0],
          viewport.bounds[1],
          [viewport.bounds[0][0], viewport.bounds[1][1]],
          [viewport.bounds[1][0], viewport.bounds[0][1]],
        ],
      };

      projection = geoNaturalEarth1().rotate(viewport.rotate).fitExtent(
        [
          [18, 18],
          [WIDTH - 18, HEIGHT - 18],
        ],
        boundsGeo
      );
      label = `${continent} · Natural Earth`;
    }

    if (!geo || !projection) {
      return {
        paths: [],
        targetPath: '',
        wrongPath: '',
        targetCentroid: null,
        targetArea: 0,
        graticulePath: '',
        mapLabel: label,
      };
    }

    const visibleTargetId = hideTarget ? '' : targetCountryId;
    const effectiveWrongId =
      wrongRegionId && wrongRegionId !== targetCountryId ? wrongRegionId : '';

    const targetFeature = visibleTargetId
      ? geo.features.find((f) => String(f.id) === visibleTargetId)
      : undefined;
    const wrongFeature = effectiveWrongId
      ? geo.features.find((f) => String(f.id) === effectiveWrongId)
      : undefined;

    const pathGenerator = geoPath(projection);
    const renderedPaths = geo.features.map((feat, index) => {
      const id = String(feat.id ?? index);
      const props = (feat.properties ?? {}) as { name?: string };
      return {
        id,
        name: props.name,
        d: pathGenerator(feat) ?? '',
        isTarget: Boolean(visibleTargetId) && id === visibleTargetId,
        isWrong: Boolean(effectiveWrongId) && id === effectiveWrongId,
      };
    });

    const tPath = targetFeature ? pathGenerator(targetFeature) ?? '' : '';
    const wPath = wrongFeature ? pathGenerator(wrongFeature) ?? '' : '';
    const tCentroid = targetFeature ? pathGenerator.centroid(targetFeature) : null;
    const tArea = targetFeature ? pathGenerator.area(targetFeature) : 0;
    const gPath = pathGenerator(geoGraticule10()) ?? '';

    return {
      paths: renderedPaths,
      targetPath: tPath,
      wrongPath: wPath,
      targetCentroid: tCentroid,
      targetArea: tArea,
      graticulePath: gPath,
      mapLabel: label,
    };
  }, [
    mode,
    continent,
    effectiveStateId,
    isDistrictMode,
    activeDistrictGeo,
    targetCountryId,
    hideTarget,
    wrongRegionId,
  ]);

  const pivotPoint = useMemo(() => {
    if (
      !hideTarget &&
      targetCentroid &&
      Number.isFinite(targetCentroid[0]) &&
      Number.isFinite(targetCentroid[1])
    ) {
      return { x: targetCentroid[0], y: targetCentroid[1] };
    }
    return { x: WIDTH / 2, y: HEIGHT / 2 };
  }, [hideTarget, targetCentroid]);

  const handleZoomIn = () => {
    setTransform((prev) =>
      zoomAroundPoint(prev, prev.zoom * MAP_ZOOM_FACTOR, pivotPoint.x, pivotPoint.y, WIDTH, HEIGHT)
    );
  };

  const handleZoomOut = () => {
    setTransform((prev) =>
      zoomAroundPoint(prev, prev.zoom / MAP_ZOOM_FACTOR, pivotPoint.x, pivotPoint.y, WIDTH, HEIGHT)
    );
  };

  const handleResetZoom = () => {
    setTransform({ zoom: 1, tx: 0, ty: 0 });
  };

  const clientToSvg = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return { x: WIDTH / 2, y: HEIGHT / 2, scaleX: 1, scaleY: 1 };
    const rect = svg.getBoundingClientRect();
    const scaleX = WIDTH / Math.max(1, rect.width);
    const scaleY = HEIGHT / Math.max(1, rect.height);
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
      scaleX,
      scaleY,
    };
  };

  const onPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Synthetic or virtual pointers may not support capture
    }
    if (pointersRef.current.size === 0) {
      wasGestureRef.current = false;
    }
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    pointerDownPosRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 2) {
      wasGestureRef.current = true;
      const pts = [...pointersRef.current.values()];
      lastPinchRef.current = {
        dist: Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y),
        mx: (pts[0].x + pts[1].x) / 2,
        my: (pts[0].y + pts[1].y) / 2,
      };
    }
  };

  const onPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const prevPt = pointersRef.current.get(e.pointerId);
    if (!prevPt) return;

    const startPt = pointerDownPosRef.current.get(e.pointerId);
    if (startPt && Math.hypot(e.clientX - startPt.x, e.clientY - startPt.y) > 6) {
      wasGestureRef.current = true;
    }

    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 2) {
      wasGestureRef.current = true;
      const pts = [...pointersRef.current.values()];
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const mx = (pts[0].x + pts[1].x) / 2;
      const my = (pts[0].y + pts[1].y) / 2;
      const last = lastPinchRef.current;

      if (last && last.dist > 8 && dist > 8) {
        const factor = dist / last.dist;
        const pivot = clientToSvg(mx, my);
        const dxSvg = (mx - last.mx) * pivot.scaleX;
        const dySvg = (my - last.my) * pivot.scaleY;

        setTransform((curr) => {
          const zoomed = zoomAroundPoint(
            curr,
            curr.zoom * factor,
            pivot.x,
            pivot.y,
            WIDTH,
            HEIGHT
          );
          return panTransform(zoomed, dxSvg, dySvg, WIDTH, HEIGHT);
        });
      }

      lastPinchRef.current = { dist, mx, my };
      return;
    }

    if (pointersRef.current.size === 1) {
      const svg = svgRef.current;
      if (!svg) return;
      const rect = svg.getBoundingClientRect();
      const dx = (e.clientX - prevPt.x) * (WIDTH / Math.max(1, rect.width));
      const dy = (e.clientY - prevPt.y) * (HEIGHT / Math.max(1, rect.height));
      setTransform((curr) => (curr.zoom > 1.01 ? panTransform(curr, dx, dy, WIDTH, HEIGHT) : curr));
    }
  };

  const onPointerUpOrCancel = (e: React.PointerEvent<SVGSVGElement>) => {
    const startPt = pointerDownPosRef.current.get(e.pointerId);
    const wasTap =
      e.type === 'pointerup' &&
      !wasGestureRef.current &&
      pointersRef.current.size === 1 &&
      (!startPt || Math.hypot(e.clientX - startPt.x, e.clientY - startPt.y) <= 6);

    pointersRef.current.delete(e.pointerId);
    pointerDownPosRef.current.delete(e.pointerId);
    if (pointersRef.current.size < 2) {
      lastPinchRef.current = null;
    }

    if (wasTap && onSelectRegion) {
      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore if capture was already released
      }
      const hit = document.elementFromPoint(e.clientX, e.clientY) ?? (e.target as Element | null);
      const regionEl = hit?.closest('[data-region-id]') as SVGElement | null;
      const regionId = regionEl?.getAttribute('data-region-id');
      if (regionId) {
        const regionName = regionEl?.getAttribute('data-region-name') ?? undefined;
        onSelectRegion(regionId, regionName);
      }
    }
  };

  const showLocatorRing =
    !hideTarget &&
    Boolean(targetPath) &&
    targetCentroid &&
    Number.isFinite(targetCentroid[0]) &&
    Number.isFinite(targetCentroid[1]) &&
    targetArea < 420;

  const baseStroke = (isDistrictMode ? 0.8 : mode === 'world' ? 0.55 : 0.7) / transform.zoom;
  const targetStroke = 1.5 / transform.zoom;
  const ringRadius = 15 / Math.sqrt(transform.zoom);
  const labelScale = 1 / Math.sqrt(transform.zoom);

  return (
    <div
      className="relative w-full overflow-hidden rounded-2xl border border-blue-200/15 bg-[#0A1128]"
      data-testid="continent-map"
      data-mode={mode}
      data-state-id={isDistrictMode ? effectiveStateId : undefined}
      data-target-id={hideTarget ? '' : targetCountryId}
      data-zoom={transform.zoom.toFixed(2)}
    >
      <div className="relative">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUpOrCancel}
          onPointerCancel={onPointerUpOrCancel}
          className={`w-full ${
            tall ? 'max-h-[300px] sm:max-h-[420px]' : 'max-h-[250px] sm:max-h-[320px]'
          } h-auto block select-none touch-none ${
            transform.zoom > 1.01
              ? 'cursor-grab active:cursor-grabbing'
              : isInteractive
                ? 'cursor-pointer'
                : 'cursor-default'
          }`}
          role="img"
          aria-label={`Interactive map: ${mapLabel}`}
        >
          <defs>
            <radialGradient id="mapGlow" cx="50%" cy="45%" r="65%">
              <stop offset="0%" stopColor="#172554" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#0A1128" stopOpacity="0" />
            </radialGradient>
          </defs>

          <rect width={WIDTH} height={HEIGHT} fill="url(#mapGlow)" />

          <g transform={`translate(${transform.tx}, ${transform.ty}) scale(${transform.zoom})`}>
            {/* Latitude / Longitude Graticule */}
            <path
              d={graticulePath}
              fill="none"
              stroke="rgba(147, 197, 253, 0.08)"
              strokeWidth={0.75 / transform.zoom}
            />

            {/* Base Regions */}
            <g>
              {paths.map((item) =>
                item.isTarget || item.isWrong ? null : (
                  <path
                    key={item.id}
                    d={item.d}
                    data-region-id={isInteractive ? item.id : undefined}
                    data-region-name={isInteractive ? item.name : undefined}
                    fill="#172349"
                    stroke="rgba(147, 197, 253, 0.28)"
                    strokeWidth={baseStroke}
                    strokeLinejoin="round"
                    className={
                      isInteractive ? 'hover:fill-[#22346E] transition-colors cursor-pointer' : undefined
                    }
                  />
                )
              )}
            </g>

            {/* Wrongly Clicked Region (Locate on Map feedback) */}
            {wrongPath && (
              <path
                d={wrongPath}
                data-wrong-region="true"
                fill="#EC4899"
                stroke="#FDF2F8"
                strokeWidth={targetStroke}
                strokeLinejoin="round"
              />
            )}

            {/* Highlighted Target Region */}
            {!hideTarget && targetPath && (
              <path
                d={targetPath}
                data-region-id={isInteractive ? targetCountryId : undefined}
                data-region-name={isInteractive ? targetName : undefined}
                fill={revealed ? '#60A5FA' : '#EC4899'}
                stroke="#FDF2F8"
                strokeWidth={targetStroke}
                strokeLinejoin="round"
                className={isInteractive ? 'cursor-pointer' : undefined}
              />
            )}

            {/* Locator Ring for Small Regions (e.g., Chennai, Goa, Delhi, Sikkim) */}
            {showLocatorRing && targetCentroid && (
              <circle
                cx={targetCentroid[0]}
                cy={targetCentroid[1]}
                r={ringRadius}
                fill="none"
                stroke={revealed ? '#93C5FD' : '#F472B6'}
                strokeWidth={1.6 / transform.zoom}
                strokeDasharray={`${4 / transform.zoom} ${3 / transform.zoom}`}
                className="pointer-events-none"
              />
            )}

            {/* Revealed Name Tag inside Map */}
            {!hideTarget && revealed && targetName && targetCentroid && Number.isFinite(targetCentroid[0]) && (
              <g
                className="pointer-events-none"
                transform={`translate(${Math.min(
                  Math.max(targetCentroid[0], 68),
                  WIDTH - 68
                )}, ${Math.max(targetCentroid[1] - 16 / transform.zoom, 24)}) scale(${labelScale})`}
              >
                <rect
                  x={-76}
                  y={-14}
                  width={152}
                  height={24}
                  rx={6}
                  fill="#080D1F"
                  fillOpacity={0.92}
                  stroke="rgba(147, 197, 253, 0.45)"
                  strokeWidth={1}
                />
                <text
                  textAnchor="middle"
                  y={2}
                  fill="#F8FAFC"
                  fontSize={12}
                  fontWeight={600}
                  fontFamily="Plus Jakarta Sans, sans-serif"
                >
                  {targetName.length > 21 ? `${targetName.slice(0, 19)}…` : targetName}
                </text>
              </g>
            )}
          </g>
        </svg>

        {isLoadingDistrictGeo && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#0A1128]/70 text-xs text-blue-200/80 pointer-events-none">
            Loading {mapLabel}…
          </div>
        )}

        {geoError && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#0A1128]/80 text-xs text-pink-300 pointer-events-none">
            Unable to load district boundaries.
          </div>
        )}
      </div>

      {/* Bottom Controls Bar: Attribution + Multi-Step Zoom Controls */}
      <div className="flex items-center justify-between gap-2 px-3 py-1.5 border-t border-blue-200/10 bg-[#080D1F]/90 text-xs text-blue-200/65">
        <span className="truncate">{mapLabel}</span>

        <div className="flex items-center gap-1 shrink-0">
          {transform.zoom > 1.05 && (
            <button
              type="button"
              onClick={handleResetZoom}
              aria-label="Reset map zoom"
              className="inline-flex items-center justify-center min-w-[34px] min-h-[34px] px-2 rounded-lg text-blue-200/80 hover:text-white hover:bg-blue-500/20 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={handleZoomOut}
            disabled={transform.zoom <= MAP_MIN_ZOOM}
            aria-label="Zoom out map"
            className="inline-flex items-center justify-center min-w-[34px] min-h-[34px] rounded-lg bg-blue-500/15 hover:bg-blue-500/25 disabled:opacity-40 disabled:cursor-default border border-blue-300/20 text-blue-100 transition-colors cursor-pointer"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <span
            className="min-w-[42px] text-center font-mono tabular-nums text-[11px] text-blue-100/85"
            aria-live="polite"
          >
            {transform.zoom.toFixed(1)}x
          </span>
          <button
            type="button"
            onClick={handleZoomIn}
            disabled={transform.zoom >= MAP_MAX_ZOOM}
            aria-label="Zoom in map"
            className="inline-flex items-center justify-center min-w-[34px] min-h-[34px] rounded-lg bg-blue-500/15 hover:bg-blue-500/25 disabled:opacity-40 disabled:cursor-default border border-blue-300/20 text-blue-100 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
