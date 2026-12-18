/**
 * Base contract for email providers (DevelopmentEmailProvider now; SMTPEmailProvider later).
 */
export class EmailProvider {
  get name() {
    throw new Error('EmailProvider.name must be implemented');
  }

  // eslint-disable-next-line no-unused-vars
  async send({ to, subject, text, html }) {
    throw new Error('EmailProvider.send() must be implemented');
  }
}
