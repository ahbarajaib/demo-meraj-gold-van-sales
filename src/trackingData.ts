import type { Van, VanDailyRoute } from './types';

export const TRACKING_DATES = [
  { key: '30 Nov 2026', label: 'Today · 30 Nov', short: 'Today', isLive: true },
  { key: '29 Nov 2026', label: 'Yesterday · 29 Nov', short: 'Yesterday', isLive: false },
  { key: '28 Nov 2026', label: 'Sat · 28 Nov', short: '28 Nov', isLive: false },
] as const;

export const VAN_COLORS: Record<number, string> = {
  0: '#c8932c', // Gold (Van 1)
  1: '#d9252c', // Meraj Red (Van 2)
  2: '#059669', // Emerald (Van 3)
};

export const getVanColor = (vanId: number) => VAN_COLORS[vanId] ?? '#2563eb';

export const VAN_DAILY_ROUTES: VanDailyRoute[] = [
  // ============================================================================
  // TODAY: 30 Nov 2026 (Live Shift In Progress)
  // ============================================================================
  {
    vanId: 0,
    dateKey: '30 Nov 2026',
    dateLabel: 'Today · 30 Nov 2026',
    deviceId: 'MG-VAN-01',
    status: 'stopped',
    speedKmh: 0,
    batteryPct: 71,
    accuracyM: 6,
    lastPing: '14s ago',
    distanceKm: 42.8,
    drivingTime: '1h 48m',
    stoppedTime: '1h 12m',
    currentAddress: '25.2582, 55.2896 · Bur Dubai',
    trips: [
      { tripNo: 1, name: '07:50 AM → 12:15 PM', startTime: '07:50 AM', endTime: '12:15 PM', distanceKm: 42.8 },
    ],
    waypoints: [
      { lat: 24.9857, lng: 55.0888, time: '07:50 AM', speedKmh: 0, accuracyM: 5, address: '24.9857, 55.0888', stopKind: 'start', durationMin: 18 },
      { lat: 25.0550, lng: 55.1430, time: '08:12 AM', speedKmh: 84, accuracyM: 8, address: '25.0550, 55.1430' },
      { lat: 25.1336, lng: 55.2070, time: '08:30 AM', speedKmh: 76, accuracyM: 7, address: '25.1336, 55.2070' },
      { lat: 25.1745, lng: 55.2595, time: '09:00 AM', speedKmh: 0, accuracyM: 5, address: '25.1745, 55.2595', stopKind: 'stop', durationMin: 11, expenseId: 'EXP-2026-0080', activityNote: 'Fuel expense logged at 09:00 AM' },
      { lat: 25.2280, lng: 55.2840, time: '09:32 AM', speedKmh: 52, accuracyM: 9, address: '25.2280, 55.2840' },
      { lat: 25.2495, lng: 55.2990, time: '09:50 AM', speedKmh: 28, accuracyM: 10, address: '25.2495, 55.2990' },
      { lat: 25.2598, lng: 55.2917, time: '10:05 AM', speedKmh: 0, accuracyM: 6, address: '25.2598, 55.2917', stopKind: 'stop', durationMin: 24, invoiceNo: 'INV-2026-0013', activityNote: 'Order INV-2026-0013 (Zahrat Al Sham Restaurant)' },
      { lat: 25.2615, lng: 55.2942, time: '10:42 AM', speedKmh: 19, accuracyM: 8, address: '25.2615, 55.2942' },
      { lat: 25.2582, lng: 55.2896, time: '12:15 PM', speedKmh: 0, accuracyM: 6, address: '25.2582, 55.2896', stopKind: 'stop', durationMin: 12 },
    ],
  },
  {
    vanId: 1,
    dateKey: '30 Nov 2026',
    dateLabel: 'Today · 30 Nov 2026',
    deviceId: 'MG-VAN-02',
    status: 'moving',
    speedKmh: 38,
    batteryPct: 84,
    accuracyM: 5,
    lastPing: '8s ago',
    distanceKm: 51.4,
    drivingTime: '2h 06m',
    stoppedTime: '1h 24m',
    currentAddress: '25.2672, 55.3198 · Deira',
    trips: [
      { tripNo: 1, name: '07:55 AM → Live', startTime: '07:55 AM', endTime: 'Live', distanceKm: 51.4 },
    ],
    waypoints: [
      { lat: 24.9857, lng: 55.0888, time: '07:55 AM', speedKmh: 0, accuracyM: 4, address: '24.9857, 55.0888', stopKind: 'start', durationMin: 20 },
      { lat: 25.0720, lng: 55.1780, time: '08:25 AM', speedKmh: 88, accuracyM: 7, address: '25.0720, 55.1780' },
      { lat: 25.1745, lng: 55.2595, time: '10:15 AM', speedKmh: 0, accuracyM: 5, address: '25.1745, 55.2595', stopKind: 'stop', durationMin: 12, expenseId: 'EXP-2026-0081', activityNote: 'Fuel expense logged at 10:15 AM' },
      { lat: 25.2190, lng: 55.2860, time: '10:38 AM', speedKmh: 62, accuracyM: 6, address: '25.2190, 55.2860' },
      { lat: 25.2422, lng: 55.3025, time: '10:52 AM', speedKmh: 0, accuracyM: 6, address: '25.2422, 55.3025', stopKind: 'stop', durationMin: 19, invoiceNo: 'INV-2026-0010', activityNote: 'Order INV-2026-0010 (Bin Dhaher Grocery)' },
      { lat: 25.2535, lng: 55.3180, time: '11:18 AM', speedKmh: 34, accuracyM: 8, address: '25.2535, 55.3180' },
      { lat: 25.2633, lng: 55.3248, time: '11:30 AM', speedKmh: 0, accuracyM: 9, address: '25.2633, 55.3248', stopKind: 'stop', durationMin: 30, invoiceNo: 'INV-2026-0011', expenseId: 'EXP-2026-0082', activityNote: 'Parking bill + Order INV-2026-0011 (Al Noor Supermarket)' },
      { lat: 25.2695, lng: 55.3140, time: '12:12 PM', speedKmh: 41, accuracyM: 7, address: '25.2695, 55.3140' },
      { lat: 25.2672, lng: 55.3198, time: '12:24 PM', speedKmh: 38, accuracyM: 5, address: '25.2672, 55.3198' },
    ],
  },
  {
    vanId: 2,
    dateKey: '30 Nov 2026',
    dateLabel: 'Today · 30 Nov 2026',
    deviceId: 'MG-VAN-03',
    status: 'stopped',
    speedKmh: 0,
    batteryPct: 92,
    accuracyM: 4,
    lastPing: '22s ago',
    distanceKm: 29.6,
    drivingTime: '1h 05m',
    stoppedTime: '1h 40m',
    currentAddress: '25.1462, 55.2225 · Al Quoz',
    trips: [
      { tripNo: 1, name: '08:10 AM → 12:05 PM', startTime: '08:10 AM', endTime: '12:05 PM', distanceKm: 29.6 },
    ],
    waypoints: [
      { lat: 25.1336, lng: 55.2272, time: '08:10 AM', speedKmh: 0, accuracyM: 4, address: '25.1336, 55.2272', stopKind: 'start', durationMin: 15 },
      { lat: 25.1390, lng: 55.2250, time: '08:15 AM', speedKmh: 0, accuracyM: 5, address: '25.1390, 55.2250', stopKind: 'stop', durationMin: 20, expenseId: 'EXP-2026-0079', activityNote: 'Maintenance expense logged at 08:15 AM' },
      { lat: 25.1185, lng: 55.2130, time: '09:10 AM', speedKmh: 0, accuracyM: 6, address: '25.1185, 55.2130', stopKind: 'stop', durationMin: 28, invoiceNo: 'INV-2026-0015', activityNote: 'Order INV-2026-0015 (Madina Kitchen Catering)' },
      { lat: 25.1295, lng: 55.2180, time: '10:02 AM', speedKmh: 45, accuracyM: 7, address: '25.1295, 55.2180' },
      { lat: 25.1462, lng: 55.2225, time: '11:48 AM', speedKmh: 0, accuracyM: 4, address: '25.1462, 55.2225', stopKind: 'stop', durationMin: 22, invoiceNo: 'INV-2026-0012', activityNote: 'Order INV-2026-0012 (Gulf Fresh Hypermarket)' },
    ],
  },

  // ============================================================================
  // YESTERDAY: 29 Nov 2026 (Wide Loop / Almost-Circle Routes Across Dubai)
  // ============================================================================
  {
    vanId: 0,
    dateKey: '29 Nov 2026',
    dateLabel: 'Yesterday · 29 Nov 2026',
    deviceId: 'MG-VAN-01',
    status: 'completed',
    speedKmh: 0,
    batteryPct: 48,
    accuracyM: 6,
    lastPing: 'Last ping 05:35 PM',
    distanceKm: 86.4,
    drivingTime: '3h 25m',
    stoppedTime: '3h 55m',
    currentAddress: '24.9882, 55.0928 · Shift ended 05:35 PM',
    trips: [
      { tripNo: 1, name: '07:45 AM → 01:15 PM (Coastal / West Outbound)', startTime: '07:45 AM', endTime: '01:15 PM', distanceKm: 43.2 },
      { tripNo: 2, name: '01:55 PM → 05:35 PM (Inland / East Return)', startTime: '01:55 PM', endTime: '05:35 PM', distanceKm: 43.2 },
    ],
    waypoints: [
      { lat: 24.9852, lng: 55.0878, time: '07:45 AM', speedKmh: 0, accuracyM: 5, address: '24.9852, 55.0878', stopKind: 'start', durationMin: 18 },
      { lat: 25.0440, lng: 55.1220, time: '08:05 AM', speedKmh: 84, accuracyM: 6, address: '25.0440, 55.1220' },
      { lat: 25.1180, lng: 55.1790, time: '08:25 AM', speedKmh: 76, accuracyM: 7, address: '25.1180, 55.1790' },
      { lat: 25.1910, lng: 55.2360, time: '08:48 AM', speedKmh: 62, accuracyM: 6, address: '25.1910, 55.2360' },
      { lat: 25.2465, lng: 55.2765, time: '09:10 AM', speedKmh: 0, accuracyM: 6, address: '25.2465, 55.2765', stopKind: 'stop', durationMin: 24 },
      { lat: 25.2598, lng: 55.2917, time: '10:35 AM', speedKmh: 0, accuracyM: 6, address: '25.2598, 55.2917', stopKind: 'stop', durationMin: 30, invoiceNo: 'INV-2026-0009', activityNote: 'Order INV-2026-0009 (Zahrat Al Sham Restaurant)' },
      { lat: 25.2520, lng: 55.3160, time: '11:45 AM', speedKmh: 48, accuracyM: 7, address: '25.2520, 55.3160' },
      { lat: 25.2060, lng: 55.3390, time: '12:40 PM', speedKmh: 70, accuracyM: 6, address: '25.2060, 55.3390' },
      { lat: 25.1640, lng: 55.3340, time: '01:15 PM', speedKmh: 0, accuracyM: 5, address: '25.1640, 55.3340', stopKind: 'stop', durationMin: 40 },
      { lat: 25.1120, lng: 55.2860, time: '02:35 PM', speedKmh: 82, accuracyM: 6, address: '25.1120, 55.2860' },
      { lat: 25.0640, lng: 55.2180, time: '03:20 PM', speedKmh: 0, accuracyM: 7, address: '25.0640, 55.2180', stopKind: 'stop', durationMin: 18 },
      { lat: 25.0120, lng: 55.1580, time: '04:45 PM', speedKmh: 85, accuracyM: 6, address: '25.0120, 55.1580' },
      { lat: 24.9882, lng: 55.0928, time: '05:35 PM', speedKmh: 0, accuracyM: 5, address: '24.9882, 55.0928', stopKind: 'end', durationMin: 12 },
    ],
  },
  {
    vanId: 1,
    dateKey: '29 Nov 2026',
    dateLabel: 'Yesterday · 29 Nov 2026',
    deviceId: 'MG-VAN-02',
    status: 'completed',
    speedKmh: 0,
    batteryPct: 54,
    accuracyM: 5,
    lastPing: 'Last ping 06:40 PM',
    distanceKm: 98.4,
    drivingTime: '4h 05m',
    stoppedTime: '4h 15m',
    currentAddress: '24.9885, 55.0932 · Shift ended 06:40 PM',
    trips: [
      { tripNo: 1, name: '07:50 AM → 01:30 PM (West E11 → Deira)', startTime: '07:50 AM', endTime: '01:30 PM', distanceKm: 47.8 },
      { tripNo: 2, name: '02:15 PM → 06:40 PM (East E311 Ring Return)', startTime: '02:15 PM', endTime: '06:40 PM', distanceKm: 50.6 },
    ],
    waypoints: [
      { lat: 24.9852, lng: 55.0878, time: '07:50 AM', speedKmh: 0, accuracyM: 4, address: '24.9852, 55.0878', stopKind: 'start', durationMin: 20 },
      { lat: 25.0860, lng: 55.1560, time: '08:18 AM', speedKmh: 88, accuracyM: 6, address: '25.0860, 55.1560' },
      { lat: 25.1880, lng: 55.2490, time: '08:45 AM', speedKmh: 82, accuracyM: 7, address: '25.1880, 55.2490' },
      { lat: 25.2422, lng: 55.2995, time: '09:15 AM', speedKmh: 0, accuracyM: 5, address: '25.2422, 55.2995', stopKind: 'stop', durationMin: 16 },
      { lat: 25.2725, lng: 55.3059, time: '10:35 AM', speedKmh: 0, accuracyM: 6, address: '25.2725, 55.3059', stopKind: 'stop', durationMin: 38, invoiceNo: 'INV-2026-0008', activityNote: 'Order INV-2026-0008 (Spice Route Trading)' },
      { lat: 25.2845, lng: 55.3460, time: '11:55 AM', speedKmh: 54, accuracyM: 6, address: '25.2845, 55.3460' },
      { lat: 25.2633, lng: 55.3890, time: '01:05 PM', speedKmh: 0, accuracyM: 6, address: '25.2633, 55.3890', stopKind: 'stop', durationMin: 32 },
      { lat: 25.2180, lng: 55.4140, time: '02:35 PM', speedKmh: 84, accuracyM: 5, address: '25.2180, 55.4140' },
      { lat: 25.1640, lng: 55.4080, time: '03:15 PM', speedKmh: 0, accuracyM: 6, address: '25.1640, 55.4080', stopKind: 'stop', durationMin: 22 },
      { lat: 25.1120, lng: 55.3680, time: '04:20 PM', speedKmh: 86, accuracyM: 7, address: '25.1120, 55.3680' },
      { lat: 25.0640, lng: 55.2980, time: '05:05 PM', speedKmh: 82, accuracyM: 6, address: '25.0640, 55.2980' },
      { lat: 25.0080, lng: 55.1820, time: '05:55 PM', speedKmh: 76, accuracyM: 6, address: '25.0080, 55.1820' },
      { lat: 24.9885, lng: 55.0932, time: '06:40 PM', speedKmh: 0, accuracyM: 5, address: '24.9885, 55.0932', stopKind: 'end', durationMin: 10 },
    ],
  },
  {
    vanId: 2,
    dateKey: '29 Nov 2026',
    dateLabel: 'Yesterday · 29 Nov 2026',
    deviceId: 'MG-VAN-03',
    status: 'completed',
    speedKmh: 0,
    batteryPct: 62,
    accuracyM: 5,
    lastPing: 'Last ping 05:10 PM',
    distanceKm: 56.8,
    drivingTime: '2h 25m',
    stoppedTime: '3h 45m',
    currentAddress: '25.1365, 55.2305 · Shift ended 05:10 PM',
    trips: [
      { tripNo: 1, name: '08:15 AM → 05:10 PM (Al Quoz – Jumeirah – Barsha Loop)', startTime: '08:15 AM', endTime: '05:10 PM', distanceKm: 56.8 },
    ],
    waypoints: [
      { lat: 25.1320, lng: 55.2255, time: '08:15 AM', speedKmh: 0, accuracyM: 5, address: '25.1320, 55.2255', stopKind: 'start', durationMin: 15 },
      { lat: 25.1480, lng: 55.2480, time: '08:45 AM', speedKmh: 56, accuracyM: 6, address: '25.1480, 55.2480' },
      { lat: 25.1760, lng: 55.2420, time: '09:20 AM', speedKmh: 0, accuracyM: 5, address: '25.1760, 55.2420', stopKind: 'stop', durationMin: 35 },
      { lat: 25.1640, lng: 55.2060, time: '10:35 AM', speedKmh: 60, accuracyM: 6, address: '25.1640, 55.2060' },
      { lat: 25.1280, lng: 55.1880, time: '11:30 AM', speedKmh: 0, accuracyM: 6, address: '25.1280, 55.1880', stopKind: 'stop', durationMin: 25 },
      { lat: 25.0980, lng: 55.2080, time: '02:20 PM', speedKmh: 0, accuracyM: 7, address: '25.0980, 55.2080', stopKind: 'stop', durationMin: 19 },
      { lat: 25.1180, lng: 55.2340, time: '03:50 PM', speedKmh: 52, accuracyM: 5, address: '25.1180, 55.2340' },
      { lat: 25.1365, lng: 55.2305, time: '05:10 PM', speedKmh: 0, accuracyM: 5, address: '25.1365, 55.2305', stopKind: 'end', durationMin: 12 },
    ],
  },

  // ============================================================================
  // 28 Nov 2026 (2 Days Ago — Includes GPS Signal Gap >5m & After-Hours Movement)
  // ============================================================================
  {
    vanId: 0,
    dateKey: '28 Nov 2026',
    dateLabel: 'Sat · 28 Nov 2026',
    deviceId: 'MG-VAN-01',
    status: 'completed',
    speedKmh: 0,
    batteryPct: 60,
    accuracyM: 7,
    lastPing: 'Last ping 05:15 PM',
    distanceKm: 61.0,
    drivingTime: '2h 40m',
    stoppedTime: '3h 30m',
    currentAddress: '24.9857, 55.0888',
    trips: [
      { tripNo: 1, name: '08:00 AM → 05:15 PM', startTime: '08:00 AM', endTime: '05:15 PM', distanceKm: 61.0 },
    ],
    waypoints: [
      { lat: 24.9857, lng: 55.0888, time: '08:00 AM', speedKmh: 0, accuracyM: 6, address: '24.9857, 55.0888', stopKind: 'start', durationMin: 15 },
      { lat: 25.2598, lng: 55.2917, time: '09:40 AM', speedKmh: 0, accuracyM: 7, address: '25.2598, 55.2917', stopKind: 'stop', durationMin: 25 },
      { lat: 25.2530, lng: 55.3030, time: '12:15 PM', speedKmh: 40, accuracyM: 8, address: '25.2530, 55.3030' },
      { lat: 24.9857, lng: 55.0888, time: '05:15 PM', speedKmh: 0, accuracyM: 6, address: '24.9857, 55.0888', stopKind: 'end', durationMin: 10 },
    ],
  },
  {
    vanId: 1,
    dateKey: '28 Nov 2026',
    dateLabel: 'Sat · 28 Nov 2026',
    deviceId: 'MG-VAN-02',
    status: 'completed',
    speedKmh: 0,
    batteryPct: 39,
    accuracyM: 8,
    lastPing: 'Last ping 09:12 PM',
    distanceKm: 79.4,
    drivingTime: '3h 35m',
    stoppedTime: '4h 05m',
    currentAddress: '25.0320, 55.1210',
    trips: [
      { tripNo: 1, name: '08:05 AM → 05:45 PM', startTime: '08:05 AM', endTime: '05:45 PM', distanceKm: 67.2 },
      { tripNo: 2, name: '08:40 PM → 09:12 PM (Off-shift)', startTime: '08:40 PM', endTime: '09:12 PM', distanceKm: 12.2, afterHours: true },
    ],
    waypoints: [
      { lat: 24.9857, lng: 55.0888, time: '08:05 AM', speedKmh: 0, accuracyM: 5, address: '24.9857, 55.0888', stopKind: 'start', durationMin: 15 },
      { lat: 25.2422, lng: 55.3025, time: '09:45 AM', speedKmh: 0, accuracyM: 7, address: '25.2422, 55.3025', stopKind: 'stop', durationMin: 20 },
      { lat: 25.2725, lng: 55.3059, time: '11:30 AM', speedKmh: 0, accuracyM: 9, address: '25.2725, 55.3059', stopKind: 'stop', durationMin: 30, gapBefore: true },
      { lat: 25.2633, lng: 55.3248, time: '02:10 PM', speedKmh: 0, accuracyM: 6, address: '25.2633, 55.3248', stopKind: 'stop', durationMin: 22 },
      { lat: 24.9857, lng: 55.0888, time: '05:45 PM', speedKmh: 0, accuracyM: 5, address: '24.9857, 55.0888', stopKind: 'stop', durationMin: 15 },
      { lat: 25.0320, lng: 55.1210, time: '08:55 PM', speedKmh: 72, accuracyM: 8, address: '25.0320, 55.1210', stopKind: 'end', durationMin: 8 },
    ],
  },
  {
    vanId: 2,
    dateKey: '28 Nov 2026',
    dateLabel: 'Sat · 28 Nov 2026',
    deviceId: 'MG-VAN-03',
    status: 'completed',
    speedKmh: 0,
    batteryPct: 75,
    accuracyM: 5,
    lastPing: 'Last ping 04:50 PM',
    distanceKm: 41.2,
    drivingTime: '1h 55m',
    stoppedTime: '3h 15m',
    currentAddress: '25.1336, 55.2272',
    trips: [
      { tripNo: 1, name: '08:20 AM → 04:50 PM', startTime: '08:20 AM', endTime: '04:50 PM', distanceKm: 41.2 },
    ],
    waypoints: [
      { lat: 25.1336, lng: 55.2272, time: '08:20 AM', speedKmh: 0, accuracyM: 5, address: '25.1336, 55.2272', stopKind: 'start', durationMin: 25 },
      { lat: 25.1185, lng: 55.2130, time: '10:50 AM', speedKmh: 0, accuracyM: 6, address: '25.1185, 55.2130', stopKind: 'stop', durationMin: 30, invoiceNo: 'INV-2026-0007', activityNote: 'Order INV-2026-0007 (Madina Kitchen Catering)' },
      { lat: 25.1462, lng: 55.2225, time: '01:40 PM', speedKmh: 0, accuracyM: 5, address: '25.1462, 55.2225', stopKind: 'stop', durationMin: 24 },
      { lat: 25.1336, lng: 55.2272, time: '04:50 PM', speedKmh: 0, accuracyM: 5, address: '25.1336, 55.2272', stopKind: 'end', durationMin: 10 },
    ],
  },
];

export function getVanRouteForDate(van: Van, dateKey: string): VanDailyRoute {
  const existing = VAN_DAILY_ROUTES.find((r) => r.vanId === van.id && r.dateKey === dateKey);
  if (existing) return existing;

  // Fallback for dynamically added vans (e.g. Van 4)
  return {
    vanId: van.id,
    dateKey,
    dateLabel: dateKey,
    deviceId: van.traccarDeviceId || `MG-VAN-${String(van.id + 1).padStart(2, '0')}`,
    status: dateKey === '30 Nov 2026' ? 'stopped' : 'completed',
    speedKmh: 0,
    batteryPct: 88,
    accuracyM: 6,
    lastPing: dateKey === '30 Nov 2026' ? '1m ago' : 'Shift closed',
    distanceKm: 18.5,
    drivingTime: '0h 45m',
    stoppedTime: '0h 30m',
    currentAddress: '25.2048, 55.2708',
    trips: [
      { tripNo: 1, name: '08:30 AM → Now', startTime: '08:30 AM', endTime: dateKey === '30 Nov 2026' ? 'Live' : '04:00 PM', distanceKm: 18.5 },
    ],
    waypoints: [
      { lat: 24.9857, lng: 55.0888, time: '08:30 AM', speedKmh: 0, accuracyM: 5, address: '24.9857, 55.0888', stopKind: 'start', durationMin: 15 },
      { lat: 25.2048, lng: 55.2708, time: '10:00 AM', speedKmh: 0, accuracyM: 6, address: '25.2048, 55.2708', stopKind: 'stop', durationMin: 15 },
    ],
  };
}
