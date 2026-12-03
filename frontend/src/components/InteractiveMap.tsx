import React, { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { Layers, AlertTriangle, MapPin } from 'lucide-react';
import { MapCoordinates, MapLayerMode } from '../services/map/IMapProvider';
import { getMapConfig } from '../services/map/mapProviderFactory';

interface InteractiveMapProps {
  pickup?: MapCoordinates | null;
  destination?: MapCoordinates | null;
  driverPosition?: MapCoordinates | null;
  routeGeometry?: [number, number][] | null;
  heightClass?: string;
  onPickupChange?: (coords: MapCoordinates) => void;
}

function buildMapStyle(layer: MapLayerMode): maplibregl.StyleSpecification {
  if (layer === 'satellite') {
    return {
      version: 8,
      sources: {
        'esri-imagery': {
          type: 'raster',
          tiles: [
            'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
          ],
          tileSize: 256,
          attribution: 'Tiles &copy; Esri World Imagery',
        },
        'esri-roads': {
          type: 'raster',
          tiles: [
            'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}',
          ],
          tileSize: 256,
        },
        'esri-places': {
          type: 'raster',
          tiles: [
            'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
          ],
          tileSize: 256,
        },
      },
      layers: [
        {
          id: 'satellite-imagery',
          type: 'raster',
          source: 'esri-imagery',
          minzoom: 0,
          maxzoom: 19,
        },
        {
          id: 'satellite-roads',
          type: 'raster',
          source: 'esri-roads',
          minzoom: 0,
          maxzoom: 19,
        },
        {
          id: 'satellite-places',
          type: 'raster',
          source: 'esri-places',
          minzoom: 0,
          maxzoom: 19,
        },
      ],
    };
  }

  return {
    version: 8,
    sources: {
      osm: {
        type: 'raster',
        tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
        tileSize: 256,
        attribution: '&copy; OpenStreetMap contributors',
      },
    },
    layers: [
      {
        id: 'osm-road-layer',
        type: 'raster',
        source: 'osm',
        minzoom: 0,
        maxzoom: 19,
      },
    ],
  };
}

export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  pickup,
  destination,
  driverPosition,
  routeGeometry,
  heightClass = 'h-[420px]',
  onPickupChange,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const pickupMarkerRef = useRef<maplibregl.Marker | null>(null);
  const destMarkerRef = useRef<maplibregl.Marker | null>(null);
  const driverMarkerRef = useRef<maplibregl.Marker | null>(null);
  const onPickupChangeRef = useRef(onPickupChange);
  onPickupChangeRef.current = onPickupChange;

  const [layerMode, setLayerMode] = useState<MapLayerMode>('satellite');
  const [mapError, setMapError] = useState<string | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);

  const config = getMapConfig();

  useEffect(() => {
    if (config.missingKeyError) {
      setMapError(config.missingKeyError);
      return;
    }
    if (!containerRef.current || mapRef.current) return;

    try {
      const initialCenter: [number, number] = pickup
        ? [pickup.lng, pickup.lat]
        : [77.5946, 12.9716];

      const map = new maplibregl.Map({
        container: containerRef.current,
        style: buildMapStyle(layerMode),
        center: initialCenter,
        zoom: pickup ? 15 : 12,
      });

      map.addControl(new maplibregl.NavigationControl({ showCompass: true }), 'top-right');

      map.on('load', () => {
        setMapLoaded(true);
      });

      map.on('click', (e) => {
        if (onPickupChangeRef.current) {
          onPickupChangeRef.current({ lat: e.lngLat.lat, lng: e.lngLat.lng });
        }
      });

      map.on('error', () => {
        // Ignore non-fatal tile overlay errors
      });

      mapRef.current = map;
    } catch {
      setMapError('Unable to initialize interactive map.');
    }

    return () => {
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, [config.missingKeyError]);

  // Switch between Satellite (with place names) and Standard Road map tiles
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    setMapLoaded(false);
    map.setStyle(buildMapStyle(layerMode));
    map.once('styledata', () => setMapLoaded(true));
  }, [layerMode]);

  // Update Pickup & Destination Markers + Route Polyline
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (pickup) {
      if (!pickupMarkerRef.current) {
        const el = document.createElement('div');
        el.className =
          'h-5 w-5 cursor-grab rounded-full border-2 border-[#FFFDF8] bg-[#E87532] shadow-md';
        const marker = new maplibregl.Marker({
          element: el,
          draggable: Boolean(onPickupChangeRef.current),
        })
          .setLngLat([pickup.lng, pickup.lat])
          .setPopup(
            new maplibregl.Popup({ offset: 18 }).setText('Pickup Location (drag to adjust)')
          )
          .addTo(map);

        marker.on('dragend', () => {
          const pos = marker.getLngLat();
          onPickupChangeRef.current?.({ lat: pos.lat, lng: pos.lng });
        });
        pickupMarkerRef.current = marker;
      } else {
        pickupMarkerRef.current.setLngLat([pickup.lng, pickup.lat]);
      }
    } else if (pickupMarkerRef.current) {
      pickupMarkerRef.current.remove();
      pickupMarkerRef.current = null;
    }

    if (destination) {
      if (!destMarkerRef.current) {
        const el = document.createElement('div');
        el.className =
          'h-5 w-5 rounded-full border-2 border-[#FFFDF8] bg-[#242321] shadow-md';
        destMarkerRef.current = new maplibregl.Marker({ element: el })
          .setLngLat([destination.lng, destination.lat])
          .setPopup(new maplibregl.Popup({ offset: 18 }).setText('Destination'))
          .addTo(map);
      } else {
        destMarkerRef.current.setLngLat([destination.lng, destination.lat]);
      }
    } else if (destMarkerRef.current) {
      destMarkerRef.current.remove();
      destMarkerRef.current = null;
    }

    if (pickup && destination) {
      const bounds = new maplibregl.LngLatBounds();
      bounds.extend([pickup.lng, pickup.lat]);
      bounds.extend([destination.lng, destination.lat]);
      map.fitBounds(bounds, { padding: 64, maxZoom: 15, duration: 700 });
    } else if (pickup) {
      map.flyTo({ center: [pickup.lng, pickup.lat], zoom: 15, duration: 700 });
    }
  }, [pickup, destination]);

  // Render genuine road route polyline
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapLoaded) return;

    const sourceId = 'veloride-route';
    const layerId = 'veloride-route-line';

    if (map.getLayer(layerId)) map.removeLayer(layerId);
    if (map.getSource(sourceId)) map.removeSource(sourceId);

    if (routeGeometry && routeGeometry.length > 1) {
      map.addSource(sourceId, {
        type: 'geojson',
        data: {
          type: 'Feature',
          properties: {},
          geometry: {
            type: 'LineString',
            coordinates: routeGeometry,
          },
        },
      });
      map.addLayer({
        id: layerId,
        type: 'line',
        source: sourceId,
        layout: {
          'line-join': 'round',
          'line-cap': 'round',
        },
        paint: {
          'line-color': '#E87532',
          'line-width': 5,
          'line-opacity': 0.92,
        },
      });
    }
  }, [routeGeometry, mapLoaded]);

  // Live Driver Marker (only shown when real GPS updates exist)
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (driverPosition) {
      if (!driverMarkerRef.current) {
        const el = document.createElement('div');
        el.className =
          'flex h-7 w-7 items-center justify-center rounded-md border-2 border-[#FFFDF8] bg-[#C65D35] text-[10px] font-bold text-[#FFFDF8] shadow-lg';
        el.textContent = 'CAB';
        driverMarkerRef.current = new maplibregl.Marker({ element: el })
          .setLngLat([driverPosition.lng, driverPosition.lat])
          .setPopup(new maplibregl.Popup({ offset: 18 }).setText('Live Driver GPS'))
          .addTo(map);
      } else {
        driverMarkerRef.current.setLngLat([driverPosition.lng, driverPosition.lat]);
      }
    } else if (driverMarkerRef.current) {
      driverMarkerRef.current.remove();
      driverMarkerRef.current = null;
    }
  }, [driverPosition]);

  if (mapError) {
    return (
      <div
        className={`flex ${heightClass} flex-col items-center justify-center rounded-lg border border-[#E5DDD1] bg-[#FFFDF8] p-6 text-center`}
      >
        <AlertTriangle className="mb-3 h-8 w-8 text-[#C65D35]" />
        <p className="text-sm font-semibold text-[#242321]">Map Service Notice</p>
        <p className="mt-1 max-w-md text-xs text-[#77716A]">{mapError}</p>
      </div>
    );
  }

  return (
    <div className={`relative w-full overflow-hidden rounded-lg border border-[#E5DDD1] ${heightClass}`}>
      <div ref={containerRef} className="h-full w-full" />

      {/* Satellite / Road Layer Toggle */}
      <div className="absolute left-3 top-3 z-10 flex items-center gap-1 rounded-md border border-[#E5DDD1] bg-[#FFFDF8]/95 p-1 shadow-sm">
        <Layers className="ml-1.5 h-3.5 w-3.5 text-[#77716A]" />
        <button
          type="button"
          onClick={() => setLayerMode('satellite')}
          className={`rounded px-2.5 py-1 text-xs font-semibold transition-colors ${
            layerMode === 'satellite'
              ? 'bg-[#E87532] text-[#FFFDF8]'
              : 'text-[#242321] hover:bg-[#F5F0E6]'
          }`}
        >
          Satellite
        </button>
        <button
          type="button"
          onClick={() => setLayerMode('road')}
          className={`rounded px-2.5 py-1 text-xs font-semibold transition-colors ${
            layerMode === 'road'
              ? 'bg-[#E87532] text-[#FFFDF8]'
              : 'text-[#242321] hover:bg-[#F5F0E6]'
          }`}
        >
          Road Map
        </button>
      </div>

      {onPickupChange && (
        <div className="pointer-events-none absolute bottom-3 left-3 z-10 flex items-center gap-2 rounded-md border border-[#E5DDD1] bg-[#FFFDF8]/95 px-3 py-1.5 text-xs text-[#77716A] shadow-sm">
          <MapPin className="h-3.5 w-3.5 text-[#E87532]" />
          <span>Click anywhere on the map or drag the orange pin to adjust pickup.</span>
        </div>
      )}
    </div>
  );
};
