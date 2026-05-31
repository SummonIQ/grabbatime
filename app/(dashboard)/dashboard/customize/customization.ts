export interface Customization {
  brandColor: string;
  accentColor: string;
  backgroundStyle: string;
  showPoweredBy: boolean;
  logoUrl: string | null;
  headline: string | null;
  subheadline: string | null;
}

export const DEFAULT_CUSTOMIZATION: Customization = {
  brandColor: '#06b6d4',
  accentColor: '#f59e0b',
  backgroundStyle: 'aurora',
  showPoweredBy: true,
  logoUrl: null,
  headline: null,
  subheadline: null,
};
