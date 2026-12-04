import nodemailer from 'nodemailer';
import { SettingsService } from './settingsService.js';
import { ErrorMonitoringService } from './errorMonitoringService.js';

export class EmailService {
  private static async getTransporter() {
    const settings = await SettingsService.getRawSettings();
    const config = settings?.emailConfig;

    if (!config || !config.host || !config.port || !config.user || !config.password) {
      throw new Error('Email configuration is missing or incomplete in settings.');
    }

    return nodemailer.createTransport({
      host: config.host,
      port: config.port,
      secure: config.port === 465, // true for 465, false for other ports
      auth: {
        user: config.user,
        pass: config.password,
      },
    });
  }

  static async sendEmail(to: string, subject: string, html: string) {
    try {
      const settings = await SettingsService.getRawSettings();
      const config = settings?.emailConfig;

      if (!config || !config.host || !config.port || !config.user || !config.password) {
        console.log('[EmailService] Email configuration is missing or incomplete. Skipping email send.');
        return false;
      }

      const transporter = await this.getTransporter();
      const senderInfo = config.senderName ? `"${config.senderName}" <${config.senderEmail || config.user}>` : (config.senderEmail || config.user);

      await transporter.sendMail({
        from: senderInfo,
        to,
        subject,
        html,
      });


      return true;
    } catch (error) {
      console.error('Error sending email:', error);
      ErrorMonitoringService.reportError(error as Error);
      return false;
    }
  }

  static async sendTestEmail(to: string) {
    return this.sendEmail(
      to,
      'Тестовое сообщение с платформы',
      '<h2>Поздравляем!</h2><p>Настройки SMTP успешно сохранены, и рассылка работает корректно.</p>'
    );
  }
}
