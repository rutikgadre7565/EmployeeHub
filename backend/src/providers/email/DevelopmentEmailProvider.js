import { EmailProvider } from './EmailProvider.js';
import { logger } from '../../utils/logger.js';

export class DevelopmentEmailProvider extends EmailProvider {
  get name() {
    return 'development';
  }

  async send({ to, subject, text }) {
    logger.info(
      { provider: this.name, to, subject },
      `[DEV EMAIL] Subject: "${subject}" -> ${to}`
    );
    if (process.env.NODE_ENV === 'development') {
      logger.debug({ text }, '[DEV EMAIL BODY]');
    }
    return { delivered: true, mode: 'development' };
  }
}
