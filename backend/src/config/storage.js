import fs from 'node:fs/promises';
import path from 'node:path';
import { env } from './env.js';

export const STORAGE_ROOT = path.resolve(process.cwd(), env.STORAGE_ROOT);

export const STORAGE_FOLDERS = {
  EMPLOYEE_PHOTOS: 'employee-photos',
  EMPLOYEE_DOCUMENTS: 'employee-documents',
  GENERATED_LETTERS: 'generated-letters',
  COMPANY_ASSETS: 'company-assets',
  TEMPORARY: 'temporary',
};

export async function ensureStorageDirectories() {
  await fs.mkdir(STORAGE_ROOT, { recursive: true });
  await Promise.all(
    Object.values(STORAGE_FOLDERS).map((folder) =>
      fs.mkdir(path.join(STORAGE_ROOT, folder), { recursive: true })
    )
  );
}
