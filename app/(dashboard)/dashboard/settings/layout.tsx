import { SettingsNav } from './settings-nav';

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="w-full space-y-5">
      <div className="pt-5 px-7">
        <h1 className="text-base font-medium">Settings</h1>
        <p className="text-sm text-muted-foreground">
          Manage your account settings and preferences
        </p>
      </div>
      <SettingsNav />
      {children}
    </div>
  );
}
