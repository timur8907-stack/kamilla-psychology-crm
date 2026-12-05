import { GoogleGenAI } from '@google/genai';
import { SettingsService } from './settingsService.js';
import crypto from 'crypto';
import { logger } from '../utils/logger.js';

interface CachedError {
  count: number;
  firstSeen: number;
  lastReported: number;
  analysis: string;
}

const errorCache = new Map<string, CachedError>();
const ERROR_CACHE_TTL = 15 * 60 * 1000; // 15 minutes
const MAX_AI_CALLS_PER_MINUTE = 5;

let aiCallsInLastMinute = 0;
let lastMinuteTimestamp = Date.now();

export class ErrorMonitoringService {
  static async reportError(error: Error | any) {
    try {
      const settings = await SettingsService.getRawSettings();
      if (!settings || !settings.geminiApiKey || !settings.telegramBotToken || !settings.telegramChatId) {
        // Silently skip if keys are not fully configured
        return;
      }

      const errorMessage = error instanceof Error ? error.stack || error.message : String(error);
      const errorHash = crypto.createHash('md5').update(errorMessage).digest('hex');
      const now = Date.now();

      // Clean old cache entries
      for (const [key, val] of errorCache.entries()) {
        if (now - val.firstSeen > ERROR_CACHE_TTL) {
          errorCache.delete(key);
        }
      }

      const cached = errorCache.get(errorHash);
      if (cached) {
        cached.count++;
        // Alert again if it's every 10th time or it's been 5 mins since last report
        if (cached.count % 10 === 0 || now - cached.lastReported > 5 * 60 * 1000) {
          cached.lastReported = now;
          await this.sendToTelegram(settings, errorMessage, cached.analysis, cached.count);
        }
        return;
      }

      // Rate limit check
      if (now - lastMinuteTimestamp > 60 * 1000) {
        aiCallsInLastMinute = 0;
        lastMinuteTimestamp = now;
      }

      let analysis = '';
      if (aiCallsInLastMinute >= MAX_AI_CALLS_PER_MINUTE) {
        analysis = '⚠️ ИИ-анализ пропущен (превышен лимит запросов к Gemini в минуту. Включен Graceful Degradation).';
      } else {
        aiCallsInLastMinute++;
        analysis = await this.analyzeWithGemini(settings.geminiApiKey, errorMessage);
      }

      errorCache.set(errorHash, {
        count: 1,
        firstSeen: now,
        lastReported: now,
        analysis
      });

      await this.sendToTelegram(settings, errorMessage, analysis, 1);

    } catch (e) {
      logger.error({ err: e }, 'Error in ErrorMonitoringService');
    }
  }

  private static async analyzeWithGemini(apiKey: string, errorMessage: string): Promise<string> {
    const ai = new GoogleGenAI({ apiKey });
    const prompt = `Ты Senior разработчик. Произошла ошибка на сервере Node.js.\nОШИБКА:\n${errorMessage}\nКратко объясни причину (1-2 предложения) и дай решение (или кусок кода). Отвечай по-русски, лаконично, для Telegram.`;
    
    try {
      const aiPromise = ai.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: prompt,
      });
      
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('AI_TIMEOUT')), 7000)
      );

      const response = await Promise.race([aiPromise, timeoutPromise]) as any;
      return response.text || 'Не удалось получить анализ от Gemini.';
    } catch (aiErr: any) {
      if (aiErr.message === 'AI_TIMEOUT') {
         return 'Gemini API Error: Превышено время ожидания ответа от ИИ (Таймаут 7 секунд).';
      }
      return 'Gemini API Error: ' + aiErr.message;
    }
  }

  private static async sendToTelegram(settings: any, errorMessage: string, analysis: string, count: number) {
    const countWarning = count > 1 ? `\n🔥 <b>Повторений за 15 мин:</b> ${count}` : '';
    const tgMessage = `🚨 <b>Критическая ошибка на сервере</b> 🚨${countWarning}\n\n🛑 <b>Ошибка:</b>\n<pre>${errorMessage.substring(0, 500).replace(/</g, '&lt;').replace(/>/g, '&gt;')}</pre>\n\n🤖 <b>Анализ Gemini:</b>\n${analysis.replace(/</g, '&lt;').replace(/>/g, '&gt;')}`;
    
    const tgUrl = `https://api.telegram.org/bot${settings.telegramBotToken}/sendMessage`;
    try {
      const res = await fetch(tgUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: settings.telegramChatId,
          text: tgMessage,
          parse_mode: 'HTML'
        })
      });
      
      if (!res.ok) {
        logger.error({ err: await res.text() }, 'Telegram API error');
      }
    } catch (err) {
      logger.error({ err }, 'Failed to send Telegram message');
    }
  }
}
