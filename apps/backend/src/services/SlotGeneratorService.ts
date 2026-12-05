import * as rruleModule from 'rrule';
const rruleLib: any = (rruleModule as any).rrulestr ? rruleModule : ((rruleModule as any).default || rruleModule);
const rrulestr = rruleLib.rrulestr || rruleLib.default?.rrulestr;
import { fromZonedTime, formatInTimeZone } from 'date-fns-tz';
import { ScheduleRule } from '@psychology-crm/db';

interface SlotCandidate {
  time: Date;
  duration: number; // in minutes
}

export class SlotGeneratorService {
  /**
   * Генерирует доступные слоты на основе правил расписания (RRULE),
   * временных границ поиска и списка уже занятых слотов.
   *
   * @param rules Массив правил расписания
   * @param searchStart Начало периода поиска (UTC)
   * @param searchEnd Конец периода поиска (UTC)
   * @param existingBookings Массив дат уже существующих бронирований
   * @returns Массив доступных дат (слотов)
   */
  static generateAvailableSlots(
    rules: ScheduleRule[],
    searchStart: Date,
    searchEnd: Date,
    existingBookings: Date[],
    blockedTimes: any[] = [],
    bufferMinutes: number = 0
  ): Date[] {
    const candidates: SlotCandidate[] = [];
    const bufferMs = Math.max(0, bufferMinutes) * 60 * 1000;
    
    // Кешируем время существующих бронировок (в миллисекундах)
    const bookingTimestamps = existingBookings.map(d => d.getTime());

    for (const rule of rules) {
      try {
        // Парсинг времени начала и окончания (формат HH:mm)
        const [startHours, startMins] = rule.startTime.split(':').map(Number);
        const [endHours, endMins] = rule.endTime.split(':').map(Number);
        
        const startMinutesTotal = startHours * 60 + startMins;
        const endMinutesTotal = endHours * 60 + endMins;

        // Крайний случай: если время старта больше или равно времени окончания
        if (startMinutesTotal >= endMinutesTotal) {
          console.warn(`[SlotGenerator] Некорректный интервал времени для правила ${rule.id}: ${rule.startTime} - ${rule.endTime}. Пропускаем.`);
          continue;
        }

        // Инициализация правила RRULE с фиксированным прошлым dtstart
        const rruleObj = rrulestr(rule.rrule, {
          dtstart: new Date(Date.UTC(2020, 0, 1, 0, 0, 0))
        });
        
        // Расширяем диапазон для RRule на 2 дня в обе стороны (с 00:00 UTC),
        // чтобы смещение часовых поясов (MSK UTC+3 vs PDT UTC-7) не обрезало вхождение дня
        const rruleSearchStart = new Date(searchStart);
        rruleSearchStart.setUTCDate(rruleSearchStart.getUTCDate() - 2);
        rruleSearchStart.setUTCHours(0, 0, 0, 0);

        const rruleSearchEnd = new Date(searchEnd);
        rruleSearchEnd.setUTCDate(rruleSearchEnd.getUTCDate() + 2);
        rruleSearchEnd.setUTCHours(23, 59, 59, 999);

        // Получение дат, соответствующих правилу, в заданном диапазоне
        const dates = rruleObj.between(rruleSearchStart, rruleSearchEnd, true);

        // Оптимизация поиска исключенных дат (exdates в формате YYYY-MM-DD)
        const exdatesSet = new Set(rule.exdates || []);
        const now = new Date();

        for (const date of dates) {
          // Извлекаем YYYY, MM, DD в "локальном" виде из UTC значений Date, которые вернула rrule
          const yyyy = date.getUTCFullYear();
          const mm = String(date.getUTCMonth() + 1).padStart(2, '0');
          const dd = String(date.getUTCDate()).padStart(2, '0');
          const dateStr = `${yyyy}-${mm}-${dd}`;

          if (exdatesSet.has(dateStr)) {
            continue; // Пропускаем исключенный день
          }

          let currentSlotMinutes = startMinutesTotal;

          // Цикл генерации слотов в течение одного дня
          while (currentSlotMinutes + rule.slotDuration <= endMinutesTotal) {
            const slotHours = Math.floor(currentSlotMinutes / 60);
            const slotMins = currentSlotMinutes % 60;

            // Формируем ISO-строку локального времени (без Z)
            const localTimeString = `${yyyy}-${mm}-${dd}T${String(slotHours).padStart(2, '0')}:${String(slotMins).padStart(2, '0')}:00`;
            
            // Конвертируем локальное время в абсолютное (Date) с учетом временной зоны правила (или дефолтной)
            const tz = rule.timezone || 'Europe/Moscow';
            const slotDate = fromZonedTime(localTimeString, tz);
            
            // Проверяем: слот попадает в запрошенный диапазон и находится в будущем
            if (slotDate >= searchStart && slotDate <= searchEnd && slotDate > now) {
              candidates.push({ time: slotDate, duration: rule.slotDuration });
            }

            currentSlotMinutes += rule.slotInterval;
          }
        }
      } catch (error) {
        // Обработка некорректных RRULE строк или других ошибок
        console.error(`[SlotGenerator] Ошибка при обработке правила ${rule.id}:`, error);
      }
    }

    // Фильтрация: удаление дубликатов (если правила пересекаются и генерируют слот на одно и то же время)
    const uniqueCandidatesMap = new Map<number, SlotCandidate>();
    for (const candidate of candidates) {
      const timeMs = candidate.time.getTime();
      // При конфликте оставляем первый найденный слот
      if (!uniqueCandidatesMap.has(timeMs)) {
        uniqueCandidatesMap.set(timeMs, candidate);
      }
    }
    
    const uniqueCandidates = Array.from(uniqueCandidatesMap.values());

    // Сортируем слоты в хронологическом порядке
    uniqueCandidates.sort((a, b) => a.time.getTime() - b.time.getTime());

    // Фильтрация: удаление слотов, пересекающихся с существующими бронированиями и блоками
    const finalSlots: Date[] = [];
    
    for (const candidate of uniqueCandidates) {
      const candidateStartMs = candidate.time.getTime();
      const candidateEndMs = candidateStartMs + candidate.duration * 60 * 1000;
      
      let isAvailable = true;

      // Проверка на заблокированные слоты (blockedTime)
      const moscowDateStr = formatInTimeZone(candidateStartMs, 'Europe/Moscow', 'dd.MM.yyyy');
      const moscowTimeStr = formatInTimeZone(candidateStartMs, 'Europe/Moscow', 'HH:mm');
      const moscowEndStr = formatInTimeZone(candidateEndMs, 'Europe/Moscow', 'HH:mm');
      
      const [dd, mm, yyyy] = moscowDateStr.split('.');
      const candidateLocalStartMins = parseInt(moscowTimeStr.split(':')[0], 10) * 60 + parseInt(moscowTimeStr.split(':')[1], 10);
      const candidateLocalEndMins = parseInt(moscowEndStr.split(':')[0], 10) * 60 + parseInt(moscowEndStr.split(':')[1], 10);
      
      const candidateDateObj = new Date(Number(yyyy), Number(mm) - 1, Number(dd));
      const moscowDayOfWeek = candidateDateObj.getDay();

      for (const block of blockedTimes) {
        let isDateMatch = false;
        
        if (block.type === 'recurring') {
          if (block.dayOfWeek === moscowDayOfWeek) isDateMatch = true;
        } else if (block.type === 'range') {
          const [bStartD, bStartM, bStartY] = block.date.split('.');
          const blockStartMs = new Date(Number(bStartY), Number(bStartM) - 1, Number(bStartD)).getTime();
          const [bEndD, bEndM, bEndY] = (block.endDate || block.date).split('.');
          const blockEndMs = new Date(Number(bEndY), Number(bEndM) - 1, Number(bEndD)).getTime();
          const candTimeMs = candidateDateObj.getTime();
          if (candTimeMs >= blockStartMs && candTimeMs <= blockEndMs) isDateMatch = true;
        } else {
          // single
          if (block.date === moscowDateStr) isDateMatch = true;
        }

        if (isDateMatch) {
          const bStartMins = parseInt(block.startTime.split(':')[0], 10) * 60 + parseInt(block.startTime.split(':')[1], 10);
          const bEndMins = parseInt(block.endTime.split(':')[0], 10) * 60 + parseInt(block.endTime.split(':')[1], 10);
          
          if (Math.max(candidateLocalStartMins, bStartMins) < Math.min(candidateLocalEndMins, bEndMins)) {
            isAvailable = false;
            break;
          }
        }
      }

      if (!isAvailable) continue;
      
      for (const bookingTimeMs of bookingTimestamps) {
        // Каждое бронирование длится candidate.duration минут
        const bookingEndMs = bookingTimeMs + candidate.duration * 60 * 1000;
        
        // Проверка с учетом буфера между встречами:
        // 1. Прямое пересечение интервалов
        // 2. Несоблюдение буфера между концом кандидата и началом следующей брони
        // 3. Несоблюдение буфера между концом предыдущей брони и началом кандидата
        const hasDirectOverlap = Math.max(candidateStartMs, bookingTimeMs) < Math.min(candidateEndMs, bookingEndMs);
        const violatesBufferBefore = (candidateEndMs <= bookingTimeMs) && (candidateEndMs + bufferMs > bookingTimeMs);
        const violatesBufferAfter = (bookingEndMs <= candidateStartMs) && (bookingEndMs + bufferMs > candidateStartMs);

        if (hasDirectOverlap || violatesBufferBefore || violatesBufferAfter) {
          isAvailable = false;
          break; // Слот недоступен, идем к следующему
        }
      }
      
      if (isAvailable) {
        finalSlots.push(candidate.time);
      }
    }

    return finalSlots;
  }
}
