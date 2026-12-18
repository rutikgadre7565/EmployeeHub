import { env } from './env.js';
import { prisma } from './prisma.js';
import { PasswordAuthProvider } from '../providers/authentication/PasswordAuthProvider.js';
import { LocalStorageProvider } from '../providers/storage/LocalStorageProvider.js';
import { DevelopmentEmailProvider } from '../providers/email/DevelopmentEmailProvider.js';

function createAuthProvider() {
  switch (env.AUTHENTICATION_PROVIDER) {
    case 'password':
      return new PasswordAuthProvider({ prisma });
    default:
      throw new Error(`Unsupported AUTHENTICATION_PROVIDER: ${env.AUTHENTICATION_PROVIDER}`);
  }
}

function createStorageProvider() {
  switch (env.STORAGE_PROVIDER) {
    case 'local':
      return new LocalStorageProvider();
    default:
      throw new Error(`Unsupported STORAGE_PROVIDER: ${env.STORAGE_PROVIDER}`);
  }
}

function createEmailProvider() {
  switch (env.EMAIL_PROVIDER) {
    case 'development':
      return new DevelopmentEmailProvider();
    default:
      throw new Error(`Unsupported EMAIL_PROVIDER: ${env.EMAIL_PROVIDER}`);
  }
}

export const providers = {
  auth: createAuthProvider(),
  storage: createStorageProvider(),
  email: createEmailProvider(),
};
