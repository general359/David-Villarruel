/**
 * Sorted Ventures — Central Site & Integration Configuration
 * Update these values with your live checkout, calendar, webhook, and contact details.
 */

export const SITE_CONFIG = {
  brandName: 'Sorted Ventures',
  tagline: 'Find where jobs may be costing you money and what to fix first.',
  metroArea: 'Your Local Metro Area (Nationwide Remote for Sprints)',

  // Easy allowlist for primary admin + future co-founders/analysts
  adminAllowlistEmails: ['villarruel.a.david@gmail.com'],

  // External booking, payment & webhook hooks (optional VITE_ env overrides supported)
  gatewayCheckoutUrl:
    (import.meta.env.VITE_LAUNCHPAD_CHECKOUT_URL as string | undefined) ||
    (import.meta.env.VITE_GATEWAY_CHECKOUT_URL as string | undefined) ||
    '',
  bookingCalendarUrl: (import.meta.env.VITE_BOOKING_CALENDAR_URL as string | undefined) || '',
  notificationWebhookUrl: (import.meta.env.VITE_NOTIFICATION_WEBHOOK_URL as string | undefined) || '',

  // Official contact & social links
  contactEmail: 'hello@sortedventures.com',
  contactPhone: '(555) 014-8920',
  linkedinUrl: 'https://linkedin.com',
  instagramUrl: 'https://instagram.com',
} as const;

/**
 * Fires a non-blocking webhook alert (e.g., Zapier / Make / Slack / Email automation)
 * whenever VITE_NOTIFICATION_WEBHOOK_URL is configured.
 */
export async function triggerSubmissionWebhook(
  eventType:
    | 'launchpad_intake'
    | 'positioning_01_intake'
    | 'menu_02_intake'
    | 'journey_03_intake'
    | 'systems_04_intake'
    | 'pricing_05_intake'
    | 'connecting_06_intake'
    | 'protection_07_intake'
    | 'scorecard_08_intake'
    | 'horizon_intake'
    | 'partner_application'
    | 'invoice_requested',
  payload: Record<string, unknown>
): Promise<boolean> {
  const url = SITE_CONFIG.notificationWebhookUrl;
  if (!url) return false;
  try {
    const response = await fetch(url, {
      signal: AbortSignal.timeout(12000),
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        event: eventType,
        timestamp: new Date().toISOString(),
        data: payload,
      }),
    });
    return response.ok;
  } catch {
    return false;
  }
}
