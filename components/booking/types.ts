export interface PageCustomization {
  brandColor: string;
  accentColor: string;
  backgroundStyle: string;
  showPoweredBy: boolean;
  logoUrl: string | null;
  headline: string | null;
  subheadline: string | null;
}

export interface MeetingType {
  id: string;
  name: string;
  description: string | null;
  duration: number;
  slug: string;
  color: string | null;
  bufferBefore: number;
  bufferAfter: number;
  requirePayment?: boolean;
  paymentAmount?: number | null;
  paymentCurrency?: string;
  smsRemindersEnabled?: boolean;
  user: {
    name: string | null;
    image: string | null;
  };
  pageCustomization?: PageCustomization | null;
}

export type DayCell = {
  date: Date;
  inMonth: boolean;
  isToday: boolean;
  isSelected: boolean;
  slotCount: number;
  loading: boolean;
};

export const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const minuteHeight = 0.75;
