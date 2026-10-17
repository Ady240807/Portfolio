// Client-side store for original certificate photos uploaded as-is
import { saveCertPhotoToDB, removeCertPhotoFromDB, getCertPhotoFromDB } from './storageDB';

const STORAGE_PREFIX = 'adyaan_portfolio_cert_photo_';
const memoryCache: Record<string, string> = {};

export function getCertificatePhoto(certKey: string): string | null {
  if (memoryCache[certKey]) return memoryCache[certKey];
  try {
    const val = localStorage.getItem(STORAGE_PREFIX + certKey);
    if (val) {
      memoryCache[certKey] = val;
      return val;
    }
  } catch (err) {
    console.error('Failed to read certificate photo from localStorage:', err);
  }

  // Pre-load from IndexedDB in background
  getCertPhotoFromDB(certKey).then((data) => {
    if (data && !memoryCache[certKey]) {
      memoryCache[certKey] = data;
      window.dispatchEvent(new CustomEvent('certificate-photos-updated', { detail: { certKey } }));
    }
  });

  return null;
}

export function saveCertificatePhoto(certKey: string, dataUrl: string): boolean {
  memoryCache[certKey] = dataUrl;
  try {
    localStorage.setItem(STORAGE_PREFIX + certKey, dataUrl);
  } catch {
    // localStorage might be full; IndexedDB will hold it
  }
  saveCertPhotoToDB(certKey, dataUrl);
  window.dispatchEvent(new CustomEvent('certificate-photos-updated', { detail: { certKey } }));
  return true;
}

export function removeCertificatePhoto(certKey: string): void {
  delete memoryCache[certKey];
  try {
    localStorage.removeItem(STORAGE_PREFIX + certKey);
  } catch (err) {
    console.error('Failed to remove certificate photo:', err);
  }
  removeCertPhotoFromDB(certKey);
  window.dispatchEvent(new CustomEvent('certificate-photos-updated', { detail: { certKey } }));
}

export function getAllCertificatePhotos(): Record<string, string> {
  const result: Record<string, string> = { ...memoryCache };
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith(STORAGE_PREFIX)) {
        const certKey = key.replace(STORAGE_PREFIX, '');
        const val = localStorage.getItem(key);
        if (val) result[certKey] = val;
      }
    }
  } catch (err) {
    console.error('Failed to read all photos:', err);
  }
  return result;
}
