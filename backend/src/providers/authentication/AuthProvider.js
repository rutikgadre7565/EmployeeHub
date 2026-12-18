/**
 * Base contract for all authentication providers (Password now; Email/SMS OTP later).
 */
export class AuthProvider {
  get name() {
    throw new Error('AuthProvider.name must be implemented');
  }

  supportsChallenge() {
    return false;
  }

  // eslint-disable-next-line no-unused-vars
  async authenticate(credentials) {
    throw new Error('AuthProvider.authenticate() must be implemented');
  }

  // eslint-disable-next-line no-unused-vars
  async verifyChallenge(challengePayload) {
    throw new Error('AuthProvider.verifyChallenge() is not supported by this provider');
  }
}
