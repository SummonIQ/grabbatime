// User Types
export type User = {
  id: string;
  email: string;
  name: string | null;
  image: string | null;
  emailVerified: Date | null;
  createdAt: Date;
  updatedAt: Date;
};

// Meeting Types
export type MeetingType = {
  id: string;
  userId: string;
  name: string;
  description: string | null;
  duration: number;
  slug: string;
  color: string | null;
  isActive: boolean;
  bufferBefore: number;
  bufferAfter: number;
  createdAt: Date;
  updatedAt: Date;
};

// Booking Types
export type Booking = {
  id: string;
  meetingTypeId: string;
  userId: string;
  startTime: Date;
  endTime: Date;
  guestName: string;
  guestEmail: string;
  guestNotes: string | null;
  status: 'confirmed' | 'cancelled' | 'rescheduled';
  timezone: string;
  createdAt: Date;
  updatedAt: Date;
};

// Availability Types
export type Availability = {
  id: string;
  userId: string;
  timezone: string;
  isDefault: boolean;
  createdAt: Date;
  updatedAt: Date;
  rules: AvailabilityRule[];
};

export type AvailabilityRule = {
  id: string;
  availabilityId: string;
  dayOfWeek: number;
  title?: string | null;
  color?: string | null;
  startTime: string;
  endTime: string;
  createdAt: Date;
};

// Calendar Types
export type CalendarConnection = {
  id: string;
  userId: string;
  provider: 'google' | 'microsoft' | 'apple';
  providerAccountId: string;
  accessToken: string;
  refreshToken: string | null;
  expiresAt: Date | null;
  calendarId: string;
  calendarName: string;
  isPrimary: boolean;
  createdAt: Date;
  updatedAt: Date;
};

// Team Types
export type Team = {
  id: string;
  name: string;
  slug: string;
  createdAt: Date;
  updatedAt: Date;
};

export type TeamMember = {
  id: string;
  teamId: string;
  userId: string;
  role: 'owner' | 'admin' | 'member';
  createdAt: Date;
};
