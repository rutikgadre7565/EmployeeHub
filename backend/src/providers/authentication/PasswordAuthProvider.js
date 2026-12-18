import bcrypt from 'bcryptjs';
import { AuthProvider } from './AuthProvider.js';
import { AppError } from '../../errors/AppError.js';

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MINUTES = 15;

export class PasswordAuthProvider extends AuthProvider {
  constructor({ prisma }) {
    super();
    this.prisma = prisma;
  }

  get name() {
    return 'password';
  }

  async authenticate({ email, password }) {
    const normalizedEmail = email.trim().toLowerCase();

    const user = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
      include: {
        role: true,
        employee: {
          select: {
            id: true,
            employeeCode: true,
            fullName: true,
          },
        },
      },
    });

    if (!user) {
      throw new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS');
    }

    if (!user.isActive) {
      throw new AppError(
        'Your account has been deactivated. Contact an administrator.',
        403,
        'ACCOUNT_INACTIVE'
      );
    }

    if (user.lockedUntil && user.lockedUntil > new Date()) {
      throw new AppError(
        'Account temporarily locked due to repeated failed login attempts. Please try again later.',
        429,
        'ACCOUNT_LOCKED'
      );
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

    if (!isPasswordValid) {
      const nextAttempts = user.failedLoginAttempts + 1;
      const shouldLock = nextAttempts >= MAX_FAILED_ATTEMPTS;

      await this.prisma.user.update({
        where: { id: user.id },
        data: {
          failedLoginAttempts: nextAttempts,
          lockedUntil: shouldLock
            ? new Date(Date.now() + LOCKOUT_MINUTES * 60 * 1000)
            : null,
        },
      });

      throw new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS', {
        userId: user.id,
        locked: shouldLock,
      });
    }

    // Reset lockout counters & record last login timestamp
    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        failedLoginAttempts: 0,
        lockedUntil: null,
        lastLoginAt: new Date(),
      },
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        role: user.role.name,
        employee: user.employee,
      },
      requiresChallenge: false,
    };
  }
}
