import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function BrandVoicePage() {
  return (
    <div className="space-y-12">
      <div>
        <h1 className="text-4xl font-bold tracking-tight mb-4">
          Brand Voice
        </h1>
        <p className="text-xl text-muted-foreground">
          GrabbaTime&apos;s voice is energetic, friendly, and empowering. We make scheduling feel effortless and fun.
        </p>
      </div>

      {/* Voice Attributes */}
      <section>
        <h2 className="text-2xl font-bold mb-6">Voice Attributes</h2>
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-pink-600 dark:text-pink-400">Energetic</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-muted-foreground">
                We bring enthusiasm to scheduling. Our language is upbeat and action-oriented.
              </p>
              <div className="space-y-2">
                <div className="p-3 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-900">
                  <p className="text-sm"><span className="text-green-600 font-semibold">✓ Do:</span> &quot;Grab your time back!&quot;</p>
                </div>
                <div className="p-3 bg-red-50 dark:bg-red-950/20 rounded-lg border border-red-200 dark:border-red-900">
                  <p className="text-sm"><span className="text-red-600 font-semibold">✗ Don&apos;t:</span> &quot;Manage your calendar.&quot;</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-purple-600 dark:text-purple-400">Friendly</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-muted-foreground">
                We&apos;re approachable and conversational, never formal or stuffy.
              </p>
              <div className="space-y-2">
                <div className="p-3 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-900">
                  <p className="text-sm"><span className="text-green-600 font-semibold">✓ Do:</span> &quot;Let&apos;s get you scheduled!&quot;</p>
                </div>
                <div className="p-3 bg-red-50 dark:bg-red-950/20 rounded-lg border border-red-200 dark:border-red-900">
                  <p className="text-sm"><span className="text-red-600 font-semibold">✗ Don&apos;t:</span> &quot;Proceed with appointment configuration.&quot;</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-blue-600 dark:text-blue-400">Empowering</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-muted-foreground">
                We help users feel capable and in control of their time.
              </p>
              <div className="space-y-2">
                <div className="p-3 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-900">
                  <p className="text-sm"><span className="text-green-600 font-semibold">✓ Do:</span> &quot;You&apos;re in control of your schedule.&quot;</p>
                </div>
                <div className="p-3 bg-red-50 dark:bg-red-950/20 rounded-lg border border-red-200 dark:border-red-900">
                  <p className="text-sm"><span className="text-red-600 font-semibold">✗ Don&apos;t:</span> &quot;The system will manage your bookings.&quot;</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-pink-600 dark:text-pink-400">Clear</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-muted-foreground">
                We communicate simply and directly, avoiding jargon.
              </p>
              <div className="space-y-2">
                <div className="p-3 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-900">
                  <p className="text-sm"><span className="text-green-600 font-semibold">✓ Do:</span> &quot;Pick your available times.&quot;</p>
                </div>
                <div className="p-3 bg-red-50 dark:bg-red-950/20 rounded-lg border border-red-200 dark:border-red-900">
                  <p className="text-sm"><span className="text-red-600 font-semibold">✗ Don&apos;t:</span> &quot;Configure temporal availability parameters.&quot;</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Writing Principles */}
      <Card>
        <CardHeader>
          <CardTitle>Writing Principles</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h3 className="font-semibold mb-3 text-lg">1. Be Action-Oriented</h3>
            <p className="text-sm text-muted-foreground mb-3">
              Use active verbs and empower users to take action. Our product name itself is a verb - &quot;grab&quot; time!
            </p>
            <div className="grid md:grid-cols-2 gap-3">
              <div className="p-3 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-900">
                <p className="text-sm font-semibold text-green-600 mb-1">✓ Good</p>
                <p className="text-sm">&quot;Schedule your first meeting&quot;</p>
                <p className="text-sm">&quot;Share your booking link&quot;</p>
              </div>
              <div className="p-3 bg-red-50 dark:bg-red-950/20 rounded-lg border border-red-200 dark:border-red-900">
                <p className="text-sm font-semibold text-red-600 mb-1">✗ Avoid</p>
                <p className="text-sm">&quot;Your first meeting can be scheduled&quot;</p>
                <p className="text-sm">&quot;The booking link is available&quot;</p>
              </div>
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-3 text-lg">2. Stay Conversational</h3>
            <p className="text-sm text-muted-foreground mb-3">
              Write like you&apos;re talking to a friend. Use contractions and natural language.
            </p>
            <div className="grid md:grid-cols-2 gap-3">
              <div className="p-3 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-900">
                <p className="text-sm font-semibold text-green-600 mb-1">✓ Good</p>
                <p className="text-sm">&quot;You&apos;re all set!&quot;</p>
                <p className="text-sm">&quot;Let&apos;s do this&quot;</p>
              </div>
              <div className="p-3 bg-red-50 dark:bg-red-950/20 rounded-lg border border-red-200 dark:border-red-900">
                <p className="text-sm font-semibold text-red-600 mb-1">✗ Avoid</p>
                <p className="text-sm">&quot;Configuration complete&quot;</p>
                <p className="text-sm">&quot;Proceed to next step&quot;</p>
              </div>
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-3 text-lg">3. Lead with Benefits</h3>
            <p className="text-sm text-muted-foreground mb-3">
              Show users what they&apos;ll gain, not just what features we have.
            </p>
            <div className="grid md:grid-cols-2 gap-3">
              <div className="p-3 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-900">
                <p className="text-sm font-semibold text-green-600 mb-1">✓ Good</p>
                <p className="text-sm">&quot;Save 10 hours per week on scheduling&quot;</p>
                <p className="text-sm">&quot;Never miss a meeting again&quot;</p>
              </div>
              <div className="p-3 bg-red-50 dark:bg-red-950/20 rounded-lg border border-red-200 dark:border-red-900">
                <p className="text-sm font-semibold text-red-600 mb-1">✗ Avoid</p>
                <p className="text-sm">&quot;Our system has automated scheduling&quot;</p>
                <p className="text-sm">&quot;We offer calendar sync&quot;</p>
              </div>
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-3 text-lg">4. Keep It Short</h3>
            <p className="text-sm text-muted-foreground mb-3">
              Users are busy. Get to the point quickly and respect their time.
            </p>
            <div className="grid md:grid-cols-2 gap-3">
              <div className="p-3 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-900">
                <p className="text-sm font-semibold text-green-600 mb-1">✓ Good</p>
                <p className="text-sm">&quot;Pick your hours&quot;</p>
                <p className="text-sm">&quot;Booking confirmed&quot;</p>
              </div>
              <div className="p-3 bg-red-50 dark:bg-red-950/20 rounded-lg border border-red-200 dark:border-red-900">
                <p className="text-sm font-semibold text-red-600 mb-1">✗ Avoid</p>
                <p className="text-sm">&quot;Please select the hours during which you are available&quot;</p>
                <p className="text-sm">&quot;Your booking request has been successfully confirmed&quot;</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tone by Context */}
      <section>
        <h2 className="text-2xl font-bold mb-6">Tone by Context</h2>
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Success Messages</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-3">Celebrate wins with enthusiasm!</p>
              <div className="space-y-2 text-sm">
                <p>✨ &quot;You&apos;re all set! Your booking page is live.&quot;</p>
                <p>🎉 &quot;Awesome! Meeting scheduled for tomorrow at 2pm.&quot;</p>
                <p>💪 &quot;Nice work! You just saved 2 hours this week.&quot;</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Error Messages</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-3">Be helpful and solution-oriented, never blame the user.</p>
              <div className="space-y-2 text-sm">
                <p>❌ Bad: &quot;Error 404. Invalid request.&quot;</p>
                <p>✅ Good: &quot;Hmm, we can&apos;t find that page. Let&apos;s get you back on track.&quot;</p>
                <p className="pt-2">❌ Bad: &quot;You entered an invalid email.&quot;</p>
                <p>✅ Good: &quot;This email doesn&apos;t look quite right. Mind checking it?&quot;</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Onboarding</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-3">Welcome warmly and guide with excitement.</p>
              <div className="space-y-2 text-sm">
                <p>👋 &quot;Welcome to GrabbaTime! Let&apos;s get you set up in 2 minutes.&quot;</p>
                <p>🚀 &quot;You&apos;re 3 steps away from your first booking!&quot;</p>
                <p>⚡ &quot;Quick tip: Connect your calendar to avoid double-bookings.&quot;</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Empty States</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-3">Encourage action with optimism.</p>
              <div className="space-y-2 text-sm">
                <p>📅 &quot;No meetings yet? Share your link and watch them roll in!&quot;</p>
                <p>⏰ &quot;Your calendar is wide open. Time to grab some bookings!&quot;</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Common Phrases */}
      <Card>
        <CardHeader>
          <CardTitle>Common Phrases to Use</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-semibold mb-3 text-pink-600 dark:text-pink-400">Preferred Phrases</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• &quot;Grab your time&quot;</li>
                <li>• &quot;Let&apos;s go&quot; / &quot;Let&apos;s do this&quot;</li>
                <li>• &quot;You&apos;re all set&quot;</li>
                <li>• &quot;Quick and easy&quot;</li>
                <li>• &quot;Takes 2 minutes&quot;</li>
                <li>• &quot;No hassle&quot;</li>
                <li>• &quot;Effortless scheduling&quot;</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-3 text-red-600 dark:text-red-400">Avoid These</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• &quot;Please be advised&quot;</li>
                <li>• &quot;Kindly note&quot;</li>
                <li>• &quot;As per&quot;</li>
                <li>• &quot;Utilize&quot; (use &quot;use&quot;)</li>
                <li>• &quot;At this point in time&quot; (use &quot;now&quot;)</li>
                <li>• &quot;In order to&quot; (use &quot;to&quot;)</li>
                <li>• Overly formal language</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
