import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BatteryCharging,
  Calendar,
  Clock,
  Crosshair,
  MapPin,
  Navigation,
  Pause,
  Play,
  Radio,
  Receipt,
  RotateCcw,
  Route as RouteIcon,
  ShieldAlert,
  Truck,
} from 'lucide-react';
import { LeafletMap, type MapRouteItem } from '../../components/LeafletMap';
import { AdminShell } from '../../components/Shell';
import { Badge, Btn, Card, Chip } from '../../components/ui';
import { useApp } from '../../store';
import { getVanColor, getVanRouteForDate, TRACKING_DATES } from '../../trackingData';

const DATE_INPUT_MAP: Record<string, string> = {
  '2026-11-30': '30 Nov 2026',
  '2026-11-29': '29 Nov 2026',
  '2026-11-28': '28 Nov 2026',
};

const KEY_TO_INPUT: Record<string, string> = {
  '30 Nov 2026': '2026-11-30',
  '29 Nov 2026': '2026-11-29',
  '28 Nov 2026': '2026-11-28',
};

export function Tracking() {
  const { route: appRoute, vans, orders, go, toast } = useApp();
  const [dateKey, setDateKey] = useState<string>(TRACKING_DATES[0].key);
  const [selectedVanId, setSelectedVanId] = useState<number | 'all'>(
    appRoute.id !== undefined ? appRoute.id : 'all',
  );
  const [focusStop, setFocusStop] = useState<{ lat: number; lng: number; nonce: number } | null>(null);

  // Live movement simulation state (Today only)
  const [liveDemo, setLiveDemo] = useState(false);
  const [liveTick, setLiveTick] = useState(0);

  // Historical / daily route playback state (Single van)
  const [isPlaying, setIsPlaying] = useState(false);
  const [playSpeed, setPlaySpeed] = useState<1 | 2 | 4>(1);
  const [playProgress, setPlayProgress] = useState<number>(0);

  const isToday = dateKey === '30 Nov 2026';

  useEffect(() => {
    if (!isToday && liveDemo) setLiveDemo(false);
  }, [isToday, liveDemo]);

  useEffect(() => {
    if (!liveDemo) return;
    const id = window.setInterval(() => setLiveTick((t) => (t + 1) % 24), 1100);
    return () => window.clearInterval(id);
  }, [liveDemo]);

  useEffect(() => {
    setIsPlaying(false);
    setPlayProgress(0);
    setFocusStop(null);
  }, [dateKey, selectedVanId]);

  useEffect(() => {
    if (!isPlaying) return;
    const id = window.setInterval(() => {
      setPlayProgress((p) => {
        if (p >= 100) {
          setIsPlaying(false);
          return 100;
        }
        return Math.min(100, p + playSpeed * 2.5);
      });
    }, 300);
    return () => window.clearInterval(id);
  }, [isPlaying, playSpeed]);

  // Build route data for all vans on selected date
  const allVanRoutes = useMemo(
    () =>
      vans.map((van) => {
        const route = getVanRouteForDate(van, dateKey);
        let livePos: [number, number] | undefined;
        if (liveDemo && isToday && van.id === 1 && route.waypoints.length >= 2) {
          const pts = route.waypoints;
          const a = pts[pts.length - 2];
          const b = pts[pts.length - 1];
          const frac = (liveTick % 12) / 11;
          livePos = [a.lat + (b.lat - a.lat) * frac, a.lng + (b.lng - a.lng) * frac];
        }
        return {
          van,
          route,
          color: getVanColor(van.id),
          livePos,
        } satisfies MapRouteItem;
      }),
    [vans, dateKey, liveDemo, isToday, liveTick],
  );

  const visibleItems = useMemo(
    () => (selectedVanId === 'all' ? allVanRoutes : allVanRoutes.filter((item) => item.van.id === selectedVanId)),
    [allVanRoutes, selectedVanId],
  );

  const focusedItem = selectedVanId === 'all' ? null : visibleItems[0] ?? null;

  // Interpolate playback marker along focused van waypoints
  const playbackState = useMemo(() => {
    if (!focusedItem || (!isPlaying && playProgress === 0)) return null;
    const pts = focusedItem.route.waypoints;
    if (pts.length < 2) return null;
    const scaled = (playProgress / 100) * (pts.length - 1);
    const idx = Math.min(pts.length - 2, Math.floor(scaled));
    const frac = scaled - idx;
    const a = pts[idx];
    const b = pts[idx + 1];
    const pos: [number, number] = [a.lat + (b.lat - a.lat) * frac, a.lng + (b.lng - a.lng) * frac];
    const activeWp = frac > 0.5 ? b : a;
    return {
      pos,
      label: `${focusedItem.van.name} · ${activeWp.time} (${activeWp.speedKmh} km/h)`,
      waypoint: activeWp,
    };
  }, [focusedItem, isPlaying, playProgress]);

  // Aggregate daily stats
  const totalDistance = allVanRoutes.reduce((sum, i) => sum + i.route.distanceKm, 0);
  const totalStops = allVanRoutes.reduce(
    (sum, i) => sum + i.route.waypoints.filter((w) => w.stopKind === 'stop').length,
    0,
  );
  const alertsCount = allVanRoutes.reduce(
    (sum, i) =>
      sum +
      i.route.waypoints.filter((w) => w.gapBefore).length +
      i.route.trips.filter((t) => t.afterHours).length,
    0,
  );

  const handleCalendarPick = (val: string) => {
    if (DATE_INPUT_MAP[val]) {
      setDateKey(DATE_INPUT_MAP[val]);
    } else {
      toast('Demo contains routes for 28–30 Nov 2026. Showing closest day.');
      setDateKey('29 Nov 2026');
    }
  };

  return (
    <AdminShell
      title="Live Map & Route History"
      subtitle="Traccar Client GPS positions, daily trip replay & stationary stops"
      actions={
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {isToday && (
            <Btn
              small
              primary={liveDemo}
              onClick={() => setLiveDemo((v) => !v)}
            >
              <Radio size={14} strokeWidth={2.2} />
              {liveDemo ? 'Live Simulation: On' : 'Simulate Live Movement'}
            </Btn>
          )}
          <Btn small onClick={() => go('a-vans')}>
            <Truck size={14} strokeWidth={2.2} /> Manage Vans
          </Btn>
        </div>
      }
    >
      {/* Date Selector & Van Filter Controls */}
      <Card style={{ marginBottom: 14, padding: '14px 16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
            <span className="mu" style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', marginRight: 4, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <Calendar size={14} /> Day (GST):
            </span>
            {TRACKING_DATES.map((d) => (
              <Chip key={d.key} on={dateKey === d.key} onClick={() => setDateKey(d.key)}>
                {d.label}
              </Chip>
            ))}
            <input
              type="date"
              aria-label="Pick history date"
              value={KEY_TO_INPUT[dateKey] ?? '2026-11-30'}
              min="2026-11-28"
              max="2026-11-30"
              onChange={(e) => handleCalendarPick(e.target.value)}
              style={{ width: 'auto', minHeight: 38, padding: '6px 10px', fontSize: 13 }}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
            <span className="mu" style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', marginRight: 4 }}>
              Van:
            </span>
            <Chip on={selectedVanId === 'all'} onClick={() => setSelectedVanId('all')}>
              All Vans ({vans.length})
            </Chip>
            {vans.map((v) => (
              <Chip key={v.id} on={selectedVanId === v.id} onClick={() => setSelectedVanId(v.id)}>
                {v.name}
              </Chip>
            ))}
          </div>
        </div>
      </Card>

      {/* Telemetry KPI Row */}
      {focusedItem ? (
        <div className="g" style={{ marginBottom: 14 }}>
          <div className="cd kp">
            <span>Tracker Device ID · {focusedItem.van.name}</span>
            <b style={{ fontSize: 22 }}>{focusedItem.route.deviceId}</b>
            <span className="mu">{focusedItem.van.rep} · {focusedItem.van.route}</span>
          </div>
          <div className="cd kp">
            <span>{isToday ? 'Current Status' : 'Shift Window'}</span>
            <b style={{ fontSize: 22, color: focusedItem.route.status === 'moving' ? 'var(--ok)' : 'var(--tx)' }}>
              {focusedItem.route.status === 'moving'
                ? `${focusedItem.route.speedKmh} km/h`
                : focusedItem.route.status === 'stopped'
                  ? 'Stopped'
                  : `${focusedItem.route.waypoints[0]?.time} – ${focusedItem.route.waypoints[focusedItem.route.waypoints.length - 1]?.time}`}
            </b>
            <span className="mu">{focusedItem.route.lastPing}</span>
          </div>
          <div className="cd kp">
            <span>Distance · {dateKey}</span>
            <b style={{ fontSize: 22 }}>{focusedItem.route.distanceKm.toFixed(1)} km</b>
            <span className="mu">Moving {focusedItem.route.drivingTime} · Parked {focusedItem.route.stoppedTime}</span>
          </div>
          <div className="cd kp">
            <span>Tablet Health</span>
            <b style={{ fontSize: 22, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <BatteryCharging size={20} style={{ color: 'var(--ok)' }} /> {focusedItem.route.batteryPct}%
            </b>
            <span className="mu">GPS Accuracy ±{focusedItem.route.accuracyM}m</span>
          </div>
        </div>
      ) : (
        <div className="g" style={{ marginBottom: 14 }}>
          <div className="cd kp">
            <span>{isToday ? 'Active Traccar Tablets' : 'Logged Fleet Vans'}</span>
            <b>{vans.length} / {vans.length}</b>
            <span className="mu">{isToday ? 'All reporting live' : `Full history for ${dateKey}`}</span>
          </div>
          <div className="cd kp">
            <span>Total Fleet Distance</span>
            <b>{totalDistance.toFixed(1)} km</b>
            <span className="mu">Combined across {vans.length} vans</span>
          </div>
          <div className="cd kp">
            <span>GPS Stops (≥ 5 min)</span>
            <b>{totalStops}</b>
            <span className="mu">Detected from speed ≈ 0</span>
          </div>
          <div className="cd kp">
            <span>Signal Gaps / Alerts</span>
            <b style={{ color: alertsCount > 0 ? 'var(--wn)' : 'var(--ok)' }}>{alertsCount}</b>
            <span className="mu">{alertsCount > 0 ? 'Signal gaps & off-shift travel' : 'Continuous signal'}</span>
          </div>
        </div>
      )}

      {/* Main Dubai OpenStreetMap Leaflet Map Card */}
      <Card style={{ marginBottom: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
          <div>
            <h2 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
              <MapPin size={18} style={{ color: 'var(--pr)' }} />
              {focusedItem
                ? `${focusedItem.van.name} Route · ${focusedItem.route.dateLabel}`
                : `Dubai Fleet Map · ${isToday ? 'Today (Live)' : dateKey}`}
            </h2>
            <p className="mu" style={{ margin: '2px 0 0', fontSize: 12 }}>
              {focusedItem
                ? 'Click any stop marker or route ping dot for exact time, speed & GPS accuracy. Full street names shown on OpenStreetMap.'
                : 'Zoom in for Dubai street names or click any van marker to inspect its stops & route history.'}
            </p>
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {visibleItems.map((item) => (
              <span
                key={item.van.id}
                onClick={() => setSelectedVanId(item.van.id)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: 12,
                  fontWeight: 600,
                  padding: '4px 10px',
                  borderRadius: 99,
                  border: '1px solid var(--bd)',
                  background: 'var(--bg)',
                  cursor: 'pointer',
                }}
              >
                <span style={{ width: 9, height: 9, borderRadius: '50%', background: item.color }} />
                {item.van.name} ({item.route.distanceKm.toFixed(0)} km)
              </span>
            ))}
          </div>
        </div>

        <LeafletMap
          items={visibleItems}
          height={440}
          showStops={selectedVanId !== 'all'}
          fitKey={`${dateKey}-${selectedVanId}`}
          playbackPos={playbackState?.pos ?? null}
          playbackPopup={playbackState?.label}
          focusStop={focusStop}
          onSelectVan={(id) => setSelectedVanId(id)}
        />

        {/* Route Playback Scrubber (Single Van Mode) */}
        {focusedItem && (
          <div
            style={{
              marginTop: 12,
              padding: '12px 14px',
              borderRadius: 12,
              background: 'var(--bg)',
              border: '1px solid var(--bd)',
              display: 'flex',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 12,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Btn
                small
                primary={isPlaying}
                onClick={() => {
                  if (playProgress >= 100) setPlayProgress(0);
                  setIsPlaying((p) => !p);
                }}
              >
                {isPlaying ? <Pause size={14} /> : <Play size={14} />}
                {isPlaying ? 'Pause' : 'Play Route'}
              </Btn>
              <Btn
                small
                onClick={() => {
                  setIsPlaying(false);
                  setPlayProgress(0);
                }}
              >
                <RotateCcw size={14} />
              </Btn>
              {([1, 2, 4] as const).map((spd) => (
                <Btn
                  key={spd}
                  small
                  primary={playSpeed === spd}
                  onClick={() => setPlaySpeed(spd)}
                >
                  {spd}x
                </Btn>
              ))}
            </div>

            <div style={{ flex: 1, minWidth: 180 }}>
              <input
                type="range"
                min={0}
                max={100}
                step={1}
                value={playProgress}
                onChange={(e) => {
                  setIsPlaying(false);
                  setPlayProgress(Number(e.target.value));
                }}
                style={{ minHeight: 24, padding: 0, cursor: 'pointer' }}
              />
            </div>

            <div style={{ fontSize: 12, minWidth: 190 }}>
              {playbackState ? (
                <span>
                  <b>{playbackState.waypoint.time}</b> · {playbackState.waypoint.speedKmh} km/h · {playbackState.waypoint.lat.toFixed(4)}, {playbackState.waypoint.lng.toFixed(4)}
                </span>
              ) : (
                <span className="mu">Drag slider or press Play to replay {focusedItem.route.dateLabel}</span>
              )}
            </div>
          </div>
        )}

        {/* Map Legend */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, marginTop: 12, fontSize: 12, color: 'var(--mu)' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <span className="stop-pin" style={{ width: 18, height: 18, fontSize: 10, background: '#059669' }}>S</span>
            Start Position
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <span className="stop-pin" style={{ width: 18, height: 18, fontSize: 10, background: '#b45309' }}>1</span>
            GPS Stop (≥ 5 min)
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <span className="stop-pin" style={{ width: 18, height: 18, fontSize: 10, background: '#2563eb' }}>2</span>
            Stop w/ App Activity (Time Match)
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <span className="stop-pin" style={{ width: 18, height: 18, fontSize: 10, background: '#dc2626' }}>E</span>
            End Position
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 22, borderTop: '3px dashed #64748b', display: 'inline-block' }} />
            No Signal / Gap (&gt; 5 min)
          </span>
        </div>
      </Card>

      {/* Bottom Details: Fleet Overview Cards OR Single-Van Stops List + Trips */}
      {selectedVanId === 'all' ? (
        <div className="g3">
          {allVanRoutes.map(({ van, route, color }) => {
            const stopsCount = route.waypoints.filter((w) => w.stopKind === 'stop').length;
            const gapCount = route.waypoints.filter((w) => w.gapBefore).length;
            const afterHoursTrips = route.trips.filter((t) => t.afterHours).length;

            return (
              <Card key={van.id}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: 10,
                        background: color,
                        color: '#fff',
                        fontWeight: 800,
                        fontSize: 13,
                        display: 'grid',
                        placeItems: 'center',
                        flexShrink: 0,
                      }}
                    >
                      V{van.id + 1}
                    </div>
                    <div>
                      <b style={{ fontSize: 15, display: 'block' }}>{van.name} · {van.rep}</b>
                      <small className="mu">{van.route} · {route.deviceId}</small>
                    </div>
                  </div>
                  <Badge kind={route.status === 'moving' ? 'ok' : route.status === 'stopped' ? 'warn' : ''}>
                    {route.status === 'moving'
                      ? `${route.speedKmh} km/h`
                      : route.status === 'stopped'
                        ? 'Stopped'
                        : 'Completed'}
                  </Badge>
                </div>

                <div style={{ fontSize: 13, padding: '10px 0', borderTop: '1px solid var(--bd)', borderBottom: '1px solid var(--bd)', marginBottom: 10 }}>
                  <div style={{ marginBottom: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Navigation size={13} style={{ color, flexShrink: 0 }} />
                    <span>{route.currentAddress}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--mu)', fontSize: 12, marginTop: 6 }}>
                    <span>Distance: <b style={{ color: 'var(--tx)' }}>{route.distanceKm.toFixed(1)} km</b></span>
                    <span>GPS stops: <b style={{ color: 'var(--tx)' }}>{stopsCount}</b></span>
                    <span>Battery: <b style={{ color: 'var(--tx)' }}>{route.batteryPct}%</b></span>
                  </div>
                </div>

                {(gapCount > 0 || afterHoursTrips > 0) && (
                  <div style={{ marginBottom: 10, padding: '6px 10px', borderRadius: 8, background: 'var(--wb)', color: 'var(--wn)', fontSize: 12, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <AlertTriangle size={14} />
                    {afterHoursTrips > 0
                      ? 'Off-shift movement + GPS gap (>5 min)'
                      : 'GPS gap (>5 min) detected'}
                  </div>
                )}

                <Btn small full onClick={() => setSelectedVanId(van.id)}>
                  <RouteIcon size={14} /> Inspect {isToday ? 'Live Route & Stops' : `${dateKey} Route`}
                </Btn>
              </Card>
            );
          })}
        </div>
      ) : focusedItem && (
        <div className="g2">
          {/* Stops List (computed from speed ≈ 0 for >= 5 min; click to centre map) */}
          <Card>
            <div style={{ marginBottom: 10 }}>
              <h2 style={{ margin: 0 }}>Stops (≥ 5 min) · {focusedItem.route.dateLabel}</h2>
              <p className="mu" style={{ margin: '2px 0 0', fontSize: 12 }}>
                Detected from GPS speed &amp; time. Click any stop to center the map on it.
              </p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {(() => {
                let stopSeq = 0;
                return focusedItem.route.waypoints
                  .filter((wp) => wp.stopKind)
                  .map((wp, idx) => {
                    if (wp.stopKind === 'stop') stopSeq += 1;
                    const matchedOrderIdx = wp.invoiceNo ? orders.findIndex((o) => o.no === wp.invoiceNo) : -1;

                    const heading =
                      wp.stopKind === 'start'
                        ? 'Start Position'
                        : wp.stopKind === 'end'
                          ? 'End Position'
                          : `Stop #${stopSeq}`;

                    return (
                      <div
                        key={`${wp.time}-${idx}`}
                        onClick={() => setFocusStop({ lat: wp.lat, lng: wp.lng, nonce: Date.now() + idx })}
                        style={{
                          padding: '10px 12px',
                          borderRadius: 10,
                          border: wp.gapBefore ? '1px solid #f59e0b' : '1px solid var(--bd)',
                          background: '#ffffff',
                          cursor: 'pointer',
                        }}
                      >
                        {wp.gapBefore && (
                          <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--dn)', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 5 }}>
                            <ShieldAlert size={13} /> GPS Signal Gap (&gt; 5 min) Before This Point
                          </div>
                        )}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                              <b style={{ fontSize: 13 }}>{wp.time}</b>
                              <b style={{ fontSize: 14 }}>{heading}</b>
                              {wp.stopKind === 'start' && <Badge kind="ok">Start</Badge>}
                              {wp.stopKind === 'end' && <Badge kind="dn">End</Badge>}
                              {wp.stopKind === 'stop' && (
                                <Badge kind={wp.activityNote ? '' : 'warn'}>
                                  {wp.durationMin ?? 5} min parked
                                </Badge>
                              )}
                            </div>
                            <div className="mu" style={{ fontSize: 12, marginTop: 3 }}>
                              GPS: {wp.lat.toFixed(4)}, {wp.lng.toFixed(4)} (±{wp.accuracyM ?? focusedItem.route.accuracyM}m)
                            </div>
                            {wp.activityNote && (
                              <div style={{ fontSize: 12, color: '#1d4ed8', fontWeight: 600, marginTop: 4 }}>
                                App activity at same time: {wp.activityNote}
                              </div>
                            )}
                          </div>

                          <div style={{ display: 'flex', gap: 6, flexShrink: 0 }} onClick={(e) => e.stopPropagation()}>
                            <Btn
                              small
                              onClick={() => setFocusStop({ lat: wp.lat, lng: wp.lng, nonce: Date.now() + idx })}
                            >
                              <Crosshair size={13} /> Locate
                            </Btn>
                            {wp.invoiceNo && (
                              <Btn
                                small
                                onClick={() => {
                                  if (matchedOrderIdx >= 0) go('a-invoice', matchedOrderIdx);
                                  else toast(`Invoice ${wp.invoiceNo} created during this stop`);
                                }}
                              >
                                <Receipt size={13} /> {wp.invoiceNo}
                              </Btn>
                            )}
                            {wp.expenseId && (
                              <Btn small onClick={() => go('a-payments')}>
                                {wp.expenseId}
                              </Btn>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  });
              })()}
            </div>
          </Card>

          {/* Right Column: Trip Segmentation & Traccar Metadata */}
          <div>
            <Card style={{ marginBottom: 14 }}>
              <h2>Trips Summary · {focusedItem.route.dateLabel}</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {focusedItem.route.trips.map((t) => (
                  <div
                    key={t.tripNo}
                    style={{
                      padding: '10px 12px',
                      borderRadius: 10,
                      background: t.afterHours ? 'var(--db)' : 'var(--bg)',
                      border: t.afterHours ? '1px solid #fca5a5' : '1px solid var(--bd)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 3 }}>
                      <b style={{ fontSize: 13 }}>Trip #{t.tripNo}: {t.name}</b>
                      {t.afterHours && <Badge kind="dn">Off-Shift</Badge>}
                    </div>
                    <div className="mu" style={{ fontSize: 12, display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <Clock size={12} /> {t.startTime} → {t.endTime}
                      </span>
                      <b>{t.distanceKm.toFixed(1)} km</b>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card>
              <h2>Traccar Client Device</h2>
              <div style={{ fontSize: 13, lineHeight: 1.9 }}>
                <div>Tracker Device ID: <b>{focusedItem.route.deviceId}</b></div>
                <div>Driver Phone: <b>{focusedItem.van.phone || '—'}</b></div>
                <div>Endpoint: <b>HTTPS (/api/v1/tracking/positions)</b></div>
                <div>Offline Buffering: <Badge kind="ok">Enabled</Badge></div>
                <div>Reporting Trigger: <b>30s interval · 30° angle · 120s idle</b></div>
              </div>
            </Card>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
