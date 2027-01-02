// Words and links of the "Where it is" section. The routes, distances and coordinates come from
// src/assets/map.json, which scripts/map.mjs writes.
import map from '@/assets/map.json';

const walk = (r: { metres: number; minutes: number }) => `${r.metres.toLocaleString('en')} m on foot, about ${r.minutes} min`;

export const VENUE = {
  title: 'Where it is',
  host: 'Odlar Yurdu University',
  address: '13 Koroglu Rahimov Street, Baku',
  copy: 'Copy address',
  copied: 'Address copied',
  // Shown when the browser refuses to copy. The address is then selected, ready for a manual copy
  copyFailed: 'Address selected, not copied',
  from: 'Walk from the metro',
  stations: [
    {
      id: 'ganjlik', name: 'Ganjlik', pin: 'Ganjlik, exit 6', walk: walk(map.routes.ganjlik),
      steps: [
        'From exit 6, along Fatali Khan Khoyski Avenue with the road on your left',
        'Turn right onto Koroglu Rahimov Street',
        'Go in through the gate on your right',
      ],
    },
    {
      id: 'narimanov', name: 'Nariman Narimanov', pin: 'Nariman Narimanov, exit 1', walk: walk(map.routes.narimanov),
      steps: [
        'From exit 1, along Tabriz Street',
        'Turn right onto Hasanoghlu Street',
        'Turn left onto Ashig Ali Street',
        'Cross Koroglu Rahimov Street to the gate',
      ],
    },
  ],
  hint: 'Press a step to see it on the map, or drag the walker.',
  walker: 'Walk the route',
  left: 'm to go',
  halls: 'We will post how to find the halls closer to the event.',
  google: 'Directions in Google Maps',
  googleUrl: `https://www.google.com/maps/dir/?api=1&destination=${map.coords.join('%2C')}&travelmode=transit`,
  larger: 'Larger map',
  smaller: 'Smaller map',
  alt: 'Street map with the walking route from the metro to Odlar Yurdu University',
  credit: '© OpenStreetMap contributors',
  creditUrl: 'https://www.openstreetmap.org/copyright',
} as const;
