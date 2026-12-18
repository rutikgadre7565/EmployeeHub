import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { StorageProvider } from './StorageProvider.js';
import { STORAGE_ROOT } from '../../config/storage.js';
import { AppError } from '../../errors/AppError.js';

export class LocalStorageProvider extends StorageProvider {
  constructor(rootDir = STORAGE_ROOT) {
    super();
    this.rootDir = path.resolve(rootDir);
  }

  get name() {
    return 'local';
  }

  resolveSafePath(relativeKey) {
    const normalized = relativeKey.replace(/\\/g, '/');
    const resolved = path.resolve(this.rootDir, normalized);
    if (!resolved.startsWith(this.rootDir + path.sep)) {
      throw new AppError('Invalid storage path detected.', 400, 'INVALID_STORAGE_PATH');
    }
    return resolved;
  }

  async save({ buffer, folder, filename }) {
    const storageKey = path.posix.join(folder, filename);
    const absolutePath = this.resolveSafePath(storageKey);
    await fsp.mkdir(path.dirname(absolutePath), { recursive: true });
    await fsp.writeFile(absolutePath, buffer);
    return { storageKey };
  }

  getReadStream(storageKey) {
    const absolutePath = this.resolveSafePath(storageKey);
    return fs.createReadStream(absolutePath);
  }

  async delete(storageKey) {
    const absolutePath = this.resolveSafePath(storageKey);
    try {
      await fsp.unlink(absolutePath);
    } catch (error) {
      if (error.code !== 'ENOENT') {
        throw error;
      }
    }
  }

  async exists(storageKey) {
    const absolutePath = this.resolveSafePath(storageKey);
    try {
      await fsp.access(absolutePath);
      return true;
    } catch {
      return false;
    }
  }
}
