import { rrulestr } from 'rrule';
const rule = rrulestr('FREQ=WEEKLY;BYDAY=MO,TU');
const dates = rule.between(new Date('2026-09-01'), new Date('2026-09-30'), true);
console.log(dates);
