import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Terms of Service | GrabbaTime',
  description: 'GrabbaTime terms of service.',
};

export default function TermsPage() {
  return (
    <div className="container mx-auto max-w-3xl px-6 py-16 sm:py-24">
      {/* Page header */}
      <div className="mb-12 border-b border-border/50 pb-8">
        <h1 className="mb-3 text-3xl font-semibold tracking-tight sm:text-4xl">Terms of Service</h1>
        <p className="text-foreground/50 text-sm">Effective date: March 15, 2026</p>
      </div>

      {/* Intro */}
      <p className="text-foreground/70 mb-12 text-base leading-relaxed">
        These Terms of Service (&ldquo;Terms&rdquo;) govern your use of GrabbaTime. By using the Service, you agree to
        these Terms.
      </p>

      {/* Sections */}
      <div className="space-y-10">
        <Section title="1. The Service">
          <p>
            GrabbaTime provides scheduling and booking tools, including booking pages, meeting types, availability rules,
            integrations, and related features.
          </p>
        </Section>

        <Section title="2. Eligibility and accounts">
          <ul>
            <li>You&apos;re responsible for maintaining the confidentiality of your account credentials.</li>
            <li>You agree to provide accurate information and keep it up to date.</li>
            <li>You&apos;re responsible for activity that happens under your account.</li>
          </ul>
        </Section>

        <Section title="3. Acceptable use">
          <p>You agree not to:</p>
          <ul>
            <li>Use the Service for unlawful, harmful, or abusive activities.</li>
            <li>Attempt to access accounts or systems you don&apos;t have permission to access.</li>
            <li>Interfere with or disrupt the Service (including probing or scanning).</li>
            <li>Reverse engineer or attempt to extract source code except where permitted by law.</li>
          </ul>
        </Section>

        <Section title="4. Your content">
          <p>
            You may provide content such as meeting type names, booking page text, and configuration. You retain ownership
            of your content, and you grant us a limited license to host and process it to operate the Service.
          </p>
        </Section>

        <Section title="5. Bookings and third parties">
          <p>
            Bookings may involve third parties (invitees, calendar providers, conferencing tools). You&apos;re responsible for
            your relationships with those third parties and for configuring the Service appropriately.
          </p>
        </Section>

        <Section title="6. Paid plans, billing, and refunds">
          <p>If you subscribe to a paid plan:</p>
          <ul>
            <li>Fees are billed in advance unless otherwise stated.</li>
            <li>Taxes may apply.</li>
            <li>Plans may change over time; we&apos;ll provide notice where required.</li>
          </ul>
          <p>Refunds (if any) are governed by your plan terms and applicable law.</p>
        </Section>

        <Section title="7. Privacy">
          <p>Our Privacy Policy explains how we collect and use personal data.</p>
        </Section>

        <Section title="8. Intellectual property">
          <p>
            The Service and its content (excluding your content) are owned by GrabbaTime and its licensors.
          </p>
        </Section>

        <Section title="9. Disclaimers">
          <p>
            The Service is provided &ldquo;as is&rdquo; and &ldquo;as available.&rdquo; To the maximum extent permitted by law, we disclaim all
            warranties.
          </p>
        </Section>

        <Section title="10. Limitation of liability">
          <p>
            To the maximum extent permitted by law, GrabbaTime will not be liable for indirect, incidental, special,
            consequential, or punitive damages, or any loss of profits, revenue, data, or goodwill.
          </p>
        </Section>

        <Section title="11. Indemnification">
          <p>
            You agree to indemnify and hold harmless GrabbaTime from claims arising out of your use of the Service or your
            violation of these Terms.
          </p>
        </Section>

        <Section title="12. Termination">
          <p>
            You may stop using the Service at any time. We may suspend or terminate access if you violate these Terms.
          </p>
        </Section>

        <Section title="13. Changes to these Terms">
          <p>
            We may update these Terms from time to time. If changes are material, we&apos;ll provide notice as required.
          </p>
        </Section>

        <Section title="14. Contact">
          <p>
            Questions about these Terms? Contact us at:{' '}
            <a href="mailto:support@grabbatime.com" className="text-violet-400 hover:underline">
              support@grabbatime.com
            </a>
          </p>
        </Section>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-border/30 bg-background/50 p-6">
      <h2 className="text-foreground mb-4 text-lg font-semibold">{title}</h2>
      <div className="text-foreground/70 space-y-3 text-sm leading-relaxed [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5 [&_li]:text-foreground/70">
        {children}
      </div>
    </div>
  );
}
