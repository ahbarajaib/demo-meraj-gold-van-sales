import { useEffect, useRef } from 'react';
import L from 'leaflet';
import type { Van, VanDailyRoute } from '../types';

export type MapRouteItem = {
  van: Van;
  route: VanDailyRoute;
  color: string;
  livePos?: [number, number];
};

type LeafletMapProps = {
  items: MapRouteItem[];
  height?: number;
  showStops?: boolean;
  fitKey: string;
  playbackPos?: [number, number] | null;
  playbackPopup?: string;
  focusStop?: { lat: number; lng: number; nonce: number } | null;
  onSelectVan?: (vanId: number) => void;
};

export function LeafletMap({
  items,
  height = 420,
  showStops = true,
  fitKey,
  playbackPos = null,
  playbackPopup,
  focusStop = null,
  onSelectVan,
}: LeafletMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const lastFitKeyRef = useRef<string>('');
  const stopMarkersRef = useRef<Array<{ lat: number; lng: number; marker: L.Marker }>>([]);

  // Initialize Leaflet map once using full OpenStreetMap street tiles
  useEffect(() => {
    const el = containerRef.current;
    if (!el || mapRef.current) return;

    const map = L.map(el, {
      center: [25.18, 55.25],
      zoom: 12,
      zoomControl: true,
      attributionControl: true,
    });

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    const group = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerGroupRef.current = group;

    const ro = new ResizeObserver(() => {
      map.invalidateSize();
    });
    ro.observe(el);

    return () => {
      ro.disconnect();
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  // Center map on a clicked stop from the stops list
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !focusStop) return;
    map.setView([focusStop.lat, focusStop.lng], 15, { animate: true });
    const match = stopMarkersRef.current.find(
      (m) => Math.abs(m.lat - focusStop.lat) < 0.0001 && Math.abs(m.lng - focusStop.lng) < 0.0001,
    );
    if (match) match.marker.openPopup();
  }, [focusStop]);

  // Render polylines, clickable GPS points, Start/Stop/End pins, and live van pins
  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();
    stopMarkersRef.current = [];
    const bounds = L.latLngBounds([]);

    items.forEach(({ van, route, color, livePos }) => {
      const pts = route.waypoints;
      if (pts.length === 0) return;

      // 1. Segmented route lines (solid for normal, dashed gray when gap > 5 min)
      for (let i = 1; i < pts.length; i++) {
        const prev = pts[i - 1];
        const curr = pts[i];
        const segment: [number, number][] = [
          [prev.lat, prev.lng],
          [curr.lat, curr.lng],
        ];
        if (curr.gapBefore) {
          L.polyline(segment, {
            color: '#64748b',
            weight: 3.5,
            opacity: 0.85,
            dashArray: '8, 8',
          })
            .bindPopup('<b>GPS Signal Gap (&gt; 5 min)</b><br/>No signal or tracker paused between points.')
            .addTo(group);
        } else {
          L.polyline(segment, {
            color,
            weight: items.length === 1 ? 4.5 : 3.5,
            opacity: items.length === 1 ? 0.92 : 0.78,
          }).addTo(group);
        }
      }

      pts.forEach((wp) => bounds.extend([wp.lat, wp.lng]));

      // 2. Detailed markers for single/route inspection (Start, End, Stops, & clickable GPS points)
      if (showStops) {
        let stopSeq = 0;

        pts.forEach((wp) => {
          // Clickable GPS point on the line showing time, speed, and accuracy
          if (!wp.stopKind) {
            const pointMarker = L.circleMarker([wp.lat, wp.lng], {
              radius: 5,
              color: '#ffffff',
              weight: 1.5,
              fillColor: color,
              fillOpacity: 0.95,
            }).bindPopup(
              `<div style="font-size:12px;line-height:1.45">
                <strong>GPS Ping · ${van.name}</strong><br/>
                <b>Time:</b> ${wp.time}<br/>
                <b>Speed:</b> ${wp.speedKmh} km/h<br/>
                <b>Accuracy:</b> &plusmn;${wp.accuracyM ?? route.accuracyM} m
              </div>`,
            );
            pointMarker.addTo(group);
            return;
          }

          let badgeText = '';
          let pinBg = '#1c1917';
          let title = 'GPS Stop';

          if (wp.stopKind === 'start') {
            badgeText = 'S';
            pinBg = '#059669'; // Green Start marker per architecture Section 5.8
            title = `Start of Day (${wp.time})`;
          } else if (wp.stopKind === 'end') {
            badgeText = 'E';
            pinBg = '#dc2626'; // Red End marker per architecture Section 5.8
            title = `End of Day (${wp.time})`;
          } else {
            stopSeq += 1;
            badgeText = String(stopSeq);
            pinBg = wp.activityNote ? '#2563eb' : '#b45309';
            title = `Stop #${stopSeq} · ${wp.durationMin ?? 5} min parked`;
          }

          const icon = L.divIcon({
            className: '',
            html: `<div class="stop-pin" style="background:${pinBg}">${badgeText}</div>`,
            iconSize: [24, 24],
            iconAnchor: [12, 12],
          });

          const popupHtml = [
            `<div style="min-width:195px;font-size:13px;line-height:1.45">`,
            `<strong>${title}</strong>`,
            `<div style="margin-top:4px;font-size:12px"><b>Time:</b> ${wp.time}${wp.durationMin ? ` (${wp.durationMin} min)` : ''}</div>`,
            `<div style="font-size:12px"><b>Coords:</b> ${wp.lat.toFixed(4)}, ${wp.lng.toFixed(4)} (&plusmn;${wp.accuracyM ?? route.accuracyM}m)</div>`,
            wp.activityNote ? `<div style="margin-top:5px;padding-top:5px;border-top:1px solid #e2e8f0;font-size:12px;color:#1d4ed8"><b>App activity at same time:</b><br/>${wp.activityNote}</div>` : '',
            `</div>`,
          ].join('');

          const marker = L.marker([wp.lat, wp.lng], { icon }).bindPopup(popupHtml).addTo(group);
          stopMarkersRef.current.push({ lat: wp.lat, lng: wp.lng, marker });
        });
      }

      // 3. Van Position Marker (Live on Today, or last position pin on multi-van map)
      if (route.status !== 'completed' || items.length > 1) {
        const lastWp = pts[pts.length - 1];
        const pos: [number, number] = livePos ?? [lastWp.lat, lastWp.lng];
        bounds.extend(pos);

        const shortCode = `V${van.id + 1}`;
        const isMoving = route.status === 'moving' || !!livePos;
        const vanIcon = L.divIcon({
          className: '',
          html: `<div class="van-pin${isMoving ? ' moving' : ''}" style="background:${color};color:#fff;border-color:#fff">${shortCode}</div>`,
          iconSize: [34, 34],
          iconAnchor: [17, 17],
        });

        const statusText =
          route.status === 'moving'
            ? `Moving · ${route.speedKmh} km/h`
            : route.status === 'stopped'
              ? 'Stopped'
              : 'Shift completed';

        const vanPopup = [
          `<div style="min-width:200px;font-size:13px;line-height:1.45">`,
          `<strong>${van.name} · ${van.rep}</strong>`,
          `<div style="color:#78716c;font-size:12px">${van.route} · ID: ${route.deviceId}</div>`,
          `<div style="margin-top:6px;font-size:12px"><b>Status:</b> ${statusText}</div>`,
          `<div style="font-size:12px"><b>Distance:</b> ${route.distanceKm.toFixed(1)} km · <b>Battery:</b> ${route.batteryPct}%</div>`,
          `<div style="color:#78716c;font-size:11px;margin-top:4px">${route.lastPing}</div>`,
          `</div>`,
        ].join('');

        const marker = L.marker(pos, { icon: vanIcon, zIndexOffset: 500 }).bindPopup(vanPopup).addTo(group);
        if (onSelectVan) {
          marker.on('click', () => onSelectVan(van.id));
        }
      }
    });

    // 4. Playback Scrubber Marker
    if (playbackPos) {
      const playIcon = L.divIcon({
        className: '',
        html: `<div class="van-pin moving" style="background:#1c1917;color:#f6b834;border-color:#f6b834">▶</div>`,
        iconSize: [34, 34],
        iconAnchor: [17, 17],
      });
      const playMarker = L.marker(playbackPos, { icon: playIcon, zIndexOffset: 900 }).addTo(group);
      if (playbackPopup) {
        playMarker.bindTooltip(playbackPopup, { permanent: true, direction: 'top', offset: [0, -16] });
      }
      bounds.extend(playbackPos);
    }

    if (bounds.isValid() && lastFitKeyRef.current !== fitKey) {
      lastFitKeyRef.current = fitKey;
      map.fitBounds(bounds, { padding: [36, 36], maxZoom: items.length === 1 ? 14 : 12 });
    }
  }, [items, showStops, fitKey, playbackPos, playbackPopup, onSelectVan]);

  return (
    <div className="map-wrap" style={{ height }}>
      <div ref={containerRef} style={{ width: '100%', height: '100%' }} />
    </div>
  );
}
