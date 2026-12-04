import { AdminSettings } from "@psychology-crm/shared";
import { env } from "../config/env.js";
import { SettingsService } from "./settingsService.js";

export function sanitizeTelegramHtml(text: string): string {
  if (!text) return '';
  let formatted = text;
  // Convert line breaks and paragraph ends
  formatted = formatted.replace(/<br\s*\/?>/gi, '\n');
  formatted = formatted.replace(/<\/p>/gi, '\n');
  formatted = formatted.replace(/<p[^>]*>/gi, '');
  formatted = formatted.replace(/<\/div>/gi, '\n');
  formatted = formatted.replace(/<div[^>]*>/gi, '');

  // Strip unsupported HTML tags, keep only Telegram-supported: b, strong, i, em, u, ins, s, strike, del, a, code, pre
  formatted = formatted.replace(/<(?!\/?(b|strong|i|em|u|ins|s|strike|del|a|code|pre)\b)[^>]+>/gi, '');

  // Clean up excessive newlines
  formatted = formatted.replace(/\n{3,}/g, '\n\n');
  return formatted.trim();
}

export function stripHtml(text: string): string {
  if (!text) return '';
  return text.replace(/<[^>]*>?/gm, '').trim();
}

export async function sendTelegramNotification(message: string, settings?: AdminSettings) {
  const sysSettings = await SettingsService.getRawSettings();
  const token = sysSettings?.telegramBotToken || settings?.telegramBotToken || env.TELEGRAM_BOT_TOKEN;
  const chatId = sysSettings?.telegramChatId || settings?.telegramAdminChatId || env.TELEGRAM_CHAT_ID;

  if (!token || !chatId) {
    console.warn("Telegram credentials missing, skipping notification");
    return;
  }

  const sanitized = sanitizeTelegramHtml(message);

  try {
    const url = `https://api.telegram.org/bot${token}/sendMessage`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: sanitized,
        parse_mode: 'HTML'
      })
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      console.warn('Telegram send failed with HTML, retrying plain text:', errData);
      // Fallback: send as plain text without parse_mode
      await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text: stripHtml(message)
        })
      });
    }
  } catch (err) {
    console.error('Ошибка отправки в Telegram:', err);
  }
}

export async function sendTelegramToClient(chatId: string, message: string, settings?: AdminSettings, replyMarkup?: any) {
  const sysSettings = await SettingsService.getRawSettings();
  const token = sysSettings?.telegramBotToken || settings?.telegramBotToken || env.TELEGRAM_BOT_TOKEN;
  if (!token || !chatId) return;

  const sanitized = sanitizeTelegramHtml(message);

  try {
    const url = `https://api.telegram.org/bot${token}/sendMessage`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: sanitized,
        parse_mode: 'HTML',
        ...(replyMarkup ? { reply_markup: replyMarkup } : {})
      })
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      console.warn('Telegram send to client failed with HTML, retrying plain text:', errData);
      // Fallback: send as plain text without parse_mode
      await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text: stripHtml(message),
          ...(replyMarkup ? { reply_markup: replyMarkup } : {})
        })
      });
    }
  } catch (err) {
    console.error('Ошибка отправки клиенту в Telegram:', err);
  }
}
export function escapeHtml(text: string): string {
  if (!text) return '';
  return text
    .toString()
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
