import { db } from '@/lib/db';
import { sendEmail } from '@/lib/email';
import { sendSms } from '@/lib/sms';

type BookingData = {
  id: string;
  userId: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string | null;
  guestNotes: string | null;
  createdAt: Date;
  startTime: Date;
  endTime: Date;
  timezone: string;
  meetingType: {
    id: string;
    name: string;
    duration: number;
  };
};

type ActionConfig = Record<string, unknown>;
type TriggerConfig = {
  meetingTypeIds?: string[];
  minLeadHours?: number | null;
  maxLeadHours?: number | null;
};

function workflowApplies(triggerConfig: TriggerConfig | null | undefined, booking: BookingData) {
  if (!triggerConfig) return true;

  if (
    Array.isArray(triggerConfig.meetingTypeIds) &&
    triggerConfig.meetingTypeIds.length > 0 &&
    !triggerConfig.meetingTypeIds.includes(booking.meetingType.id)
  ) {
    return false;
  }

  const leadHours = (booking.startTime.getTime() - booking.createdAt.getTime()) / (1000 * 60 * 60);
  if (typeof triggerConfig.minLeadHours === 'number' && leadHours < triggerConfig.minLeadHours) {
    return false;
  }
  if (typeof triggerConfig.maxLeadHours === 'number' && leadHours > triggerConfig.maxLeadHours) {
    return false;
  }

  return true;
}

function replaceTemplateVars(template: string, booking: BookingData): string {
  return template
    .replace(/\{\{guestName\}\}/g, booking.guestName)
    .replace(/\{\{guestEmail\}\}/g, booking.guestEmail)
    .replace(/\{\{meetingType\}\}/g, booking.meetingType.name)
    .replace(/\{\{duration\}\}/g, String(booking.meetingType.duration))
    .replace(/\{\{startTime\}\}/g, booking.startTime.toISOString())
    .replace(/\{\{endTime\}\}/g, booking.endTime.toISOString())
    .replace(/\{\{timezone\}\}/g, booking.timezone)
    .replace(/\{\{guestNotes\}\}/g, booking.guestNotes ?? '')
    .replace(/\{\{guestPhone\}\}/g, booking.guestPhone ?? '');
}

async function executeSendEmail(config: ActionConfig, booking: BookingData) {
  const to = replaceTemplateVars(String(config.to ?? ''), booking);
  const subject = replaceTemplateVars(String(config.subject ?? ''), booking);
  const body = replaceTemplateVars(String(config.body ?? ''), booking);

  await sendEmail({
    to,
    subject,
    html: body,
  });
}

async function executeSendSms(config: ActionConfig, booking: BookingData) {
  const to = replaceTemplateVars(String(config.to ?? ''), booking);
  const body = replaceTemplateVars(String(config.body ?? ''), booking);

  if (!to || to === 'null') return;

  const result = await sendSms({ to, body });
  if (!result.success) {
    throw new Error(result.error ?? 'SMS send failed');
  }
}

async function executeCallWebhook(config: ActionConfig, booking: BookingData) {
  const url = String(config.url ?? '');

  await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      event: 'workflow.action',
      booking: {
        id: booking.id,
        guestName: booking.guestName,
        guestEmail: booking.guestEmail,
        guestNotes: booking.guestNotes,
        startTime: booking.startTime.toISOString(),
        endTime: booking.endTime.toISOString(),
        timezone: booking.timezone,
        meetingType: booking.meetingType,
      },
    }),
    signal: AbortSignal.timeout(10_000),
  });
}

export async function evaluateWorkflows(
  event: string,
  booking: BookingData
): Promise<{ executed: number; errors: number }> {
  const workflows = await db.workflow.findMany({
    where: {
      userId: booking.userId,
      isActive: true,
      trigger: event,
    },
    include: {
      actions: {
        orderBy: { order: 'asc' },
      },
    },
  });

  let executed = 0;
  let errors = 0;

  for (const workflow of workflows) {
    const triggerConfig = (workflow.triggerConfig as TriggerConfig | null | undefined) ?? null;
    if (!workflowApplies(triggerConfig, booking)) {
      continue;
    }

    for (const action of workflow.actions) {
      try {
        const config = action.config as ActionConfig;

        switch (action.type) {
          case 'send_email':
            await executeSendEmail(config, booking);
            break;
          case 'call_webhook':
            await executeCallWebhook(config, booking);
            break;
          case 'send_sms':
            await executeSendSms(config, booking);
            break;
          default:
            console.warn(`Unknown workflow action type: ${action.type}`);
            errors++;
            continue;
        }

        executed++;
      } catch (error) {
        errors++;
        console.error(
          `Workflow action failed: workflow=${workflow.id} action=${action.id} type=${action.type}`,
          error
        );
      }
    }
  }

  return { executed, errors };
}
