/**
 * Base contract for storage providers (LocalStorageProvider now; S3StorageProvider later).
 */
export class StorageProvider {
  get name() {
    throw new Error('StorageProvider.name must be implemented');
  }

  // eslint-disable-next-line no-unused-vars
  async save({ buffer, folder, filename }) {
    throw new Error('StorageProvider.save() must be implemented');
  }

  // eslint-disable-next-line no-unused-vars
  getReadStream(storageKey) {
    throw new Error('StorageProvider.getReadStream() must be implemented');
  }

  // eslint-disable-next-line no-unused-vars
  async delete(storageKey) {
    throw new Error('StorageProvider.delete() must be implemented');
  }

  // eslint-disable-next-line no-unused-vars
  async exists(storageKey) {
    throw new Error('StorageProvider.exists() must be implemented');
  }
}
