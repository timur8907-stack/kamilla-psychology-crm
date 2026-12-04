export const BookingFlow = {
  THERAPY: 'therapy',
  SPECIALISTS: 'specialists'
} as const;

export type BookingFlowType = typeof BookingFlow[keyof typeof BookingFlow];
