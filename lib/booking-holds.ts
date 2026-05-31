const PENDING_PAYMENT_HOLD_MINUTES = 30;

export function getPendingPaymentHoldCutoff(now = new Date()) {
  return new Date(now.getTime() - PENDING_PAYMENT_HOLD_MINUTES * 60 * 1000);
}

export function buildBlockingBookingStatusWhere(now = new Date()) {
  return {
    OR: [
      { status: 'confirmed' as const },
      {
        status: 'pending' as const,
        paymentStatus: 'pending',
        createdAt: { gte: getPendingPaymentHoldCutoff(now) },
      },
    ],
  };
}

export function getPendingPaymentHoldExpiresAt(now = new Date()) {
  return new Date(now.getTime() + PENDING_PAYMENT_HOLD_MINUTES * 60 * 1000);
}
