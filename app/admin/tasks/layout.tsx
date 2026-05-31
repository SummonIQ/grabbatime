import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Setup Tasks - Admin',
};

export default function TasksLayout({ children }: { children: React.ReactNode }) {
  return children;
}
