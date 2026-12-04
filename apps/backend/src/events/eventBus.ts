import { EventEmitter } from 'events';

class EventBus extends EventEmitter {}

export const eventBus = new EventBus();

export enum EventName {
  BOOKING_CREATED_FREE = 'BOOKING_CREATED_FREE',
  BOOKING_CREATED_BALANCE = 'BOOKING_CREATED_BALANCE',
  BOOKING_CREATED_PENDING = 'BOOKING_CREATED_PENDING',
}
