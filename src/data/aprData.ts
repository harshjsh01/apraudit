export type RegionKey = 'apac' | 'emea' | 'americas';

export interface GlobeHub {
  readonly name: string;
  readonly lat: number;
  readonly lon: number;
  readonly primary?: boolean;
}

export const GLOBE_HUBS: readonly GlobeHub[] = [
  { name: 'India (Mumbai)', lat: 19.07, lon: 72.87, primary: true },
  { name: 'UAE', lat: 25.2, lon: 55.27 },
  { name: 'Singapore', lat: 1.35, lon: 103.82 },
  { name: 'UK', lat: 51.5, lon: -0.12 },
  { name: 'USA', lat: 40.71, lon: -74.0 },
  { name: 'Germany', lat: 50.11, lon: 8.68 },
  { name: 'Mauritius', lat: -20.16, lon: 57.5 },
  { name: 'Australia', lat: -33.86, lon: 151.2 },
  { name: 'Netherlands', lat: 52.37, lon: 4.89 },
  { name: 'Switzerland', lat: 47.37, lon: 8.54 },
  { name: 'Saudi Arabia', lat: 24.71, lon: 46.67 },
  { name: 'Canada', lat: 43.65, lon: -79.38 },
  { name: 'Hong Kong', lat: 22.31, lon: 114.16 },
];

export const FYE_DEADLINE_COPY: Readonly<Record<'march' | 'december', string>> = {
  march:
    'For a foreign entity accounting year ending on or before 31 March, the APR is generally due by 31 December of the same calendar year. Please confirm the position for your case.',
  december:
    'For a foreign entity accounting year ending on 31 December, the APR is generally due by 31 December of the following calendar year. Please confirm the position for your case.',
};
