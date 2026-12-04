import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';

interface SendArgs {
  to: string;
  subject: string;
  html: string;
}

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private resend: Resend | null = null;
  private readonly from: string;
  private readonly adminEmail: string;

  constructor(private config: ConfigService) {
    const apiKey = this.config.get<string>('RESEND_API_KEY');
    this.from = this.config.get<string>('MAIL_FROM') ?? 'PrintWorks3D <onboarding@resend.dev>';
    this.adminEmail = this.config.get<string>('ADMIN_EMAIL') ?? '';
    if (apiKey) {
      this.resend = new Resend(apiKey);
    } else {
      this.logger.warn(
        'RESEND_API_KEY not set — emails will be logged to console instead of sent.',
      );
    }
  }

  getAdminEmail(): string {
    return this.adminEmail;
  }

  /**
   * Send an email. Never throws — email failures must not break the
   * business flow (order is already saved by the time this runs).
   */
  async send({ to, subject, html }: SendArgs): Promise<void> {
    if (!to) return;

    if (!this.resend) {
      this.logger.log(
        `[DEV EMAIL] To: ${to} | Subject: ${subject}\n${html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 500)}`,
      );
      return;
    }

    try {
      const { error } = await this.resend.emails.send({
        from: this.from,
        to,
        subject,
        html,
      });
      if (error) {
        this.logger.error(`Resend error for ${to}: ${JSON.stringify(error)}`);
      } else {
        this.logger.log(`Email sent to ${to}: "${subject}"`);
      }
    } catch (e) {
      this.logger.error(
        `Failed to send email to ${to}: ${(e as Error).message}`,
      );
    }
  }
}
