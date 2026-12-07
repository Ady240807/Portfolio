// Robust client-side persistence using IndexedDB with fallback to localStorage
// Designed for storing user-uploaded certificate photos, project photos, documents, and edited project content without hitting 5MB limits.

export interface StoredProjectMedia {
  id: string;
  projectId: string;
  type: 'photo' | 'document';
  title: string;
  caption?: string;
  dataUrl?: string; // Base64 or Blob URL for file
  fileName?: string;
  fileSize?: string;
  externalUrl?: string; // Optional external link (Google Drive, GitHub, paper)
  createdAt: string;
}

export interface ProjectCustomDetails {
  projectId: string;
  title?: string;
  brief?: string;
  summary?: string;
  context?: string;
  components?: string[];
  useCases?: string[];
  updatedAt?: string;
}

const DB_NAME = 'adyaan_portfolio_db';
const DB_VERSION = 1;

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      return reject(new Error('IndexedDB not supported'));
    }
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains('certificate_photos')) {
        db.createObjectStore('certificate_photos', { keyPath: 'key' });
      }
      if (!db.objectStoreNames.contains('project_media')) {
        const mediaStore = db.createObjectStore('project_media', { keyPath: 'id' });
        mediaStore.createIndex('projectId', 'projectId', { unique: false });
      }
      if (!db.objectStoreNames.contains('project_overrides')) {
        db.createObjectStore('project_overrides', { keyPath: 'projectId' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// ===================== CERTIFICATE PHOTOS =====================

export async function getCertPhotoFromDB(certKey: string): Promise<string | null> {
  try {
    const db = await openDB();
    return new Promise((resolve) => {
      const tx = db.transaction('certificate_photos', 'readonly');
      const store = tx.objectStore('certificate_photos');
      const req = store.get(certKey);
      req.onsuccess = () => {
        if (req.result?.dataUrl) {
          resolve(req.result.dataUrl);
        } else {
          // fallback to localStorage
          const local = localStorage.getItem(`adyaan_portfolio_cert_photo_${certKey}`);
          resolve(local);
        }
      };
      req.onerror = () => {
        const local = localStorage.getItem(`adyaan_portfolio_cert_photo_${certKey}`);
        resolve(local);
      };
    });
  } catch {
    return localStorage.getItem(`adyaan_portfolio_cert_photo_${certKey}`);
  }
}

export async function saveCertPhotoToDB(certKey: string, dataUrl: string): Promise<boolean> {
  try {
    // Also save in localStorage as small-size quick sync if possible
    try {
      localStorage.setItem(`adyaan_portfolio_cert_photo_${certKey}`, dataUrl);
    } catch {
      // ignore localStorage quota error; IndexedDB will hold it
    }

    const db = await openDB();
    return new Promise((resolve) => {
      const tx = db.transaction('certificate_photos', 'readwrite');
      const store = tx.objectStore('certificate_photos');
      store.put({ key: certKey, dataUrl, updatedAt: new Date().toISOString() });
      tx.oncomplete = () => {
        window.dispatchEvent(new CustomEvent('certificate-photos-updated', { detail: { certKey } }));
        resolve(true);
      };
      tx.onerror = () => resolve(false);
    });
  } catch {
    window.dispatchEvent(new CustomEvent('certificate-photos-updated', { detail: { certKey } }));
    return true;
  }
}

export async function removeCertPhotoFromDB(certKey: string): Promise<void> {
  try {
    localStorage.removeItem(`adyaan_portfolio_cert_photo_${certKey}`);
    const db = await openDB();
    const tx = db.transaction('certificate_photos', 'readwrite');
    const store = tx.objectStore('certificate_photos');
    store.delete(certKey);
    tx.oncomplete = () => {
      window.dispatchEvent(new CustomEvent('certificate-photos-updated', { detail: { certKey } }));
    };
  } catch {
    window.dispatchEvent(new CustomEvent('certificate-photos-updated', { detail: { certKey } }));
  }
}

// ===================== PROJECT MEDIA (PHOTOS & DOCUMENTS) =====================

export async function purgeLegacyDiagramPhotos(): Promise<void> {
  try {
    const migratedKey = 'adyaan_portfolio_migrated_diagrams_v2';
    if (typeof window !== 'undefined' && localStorage.getItem(migratedKey)) {
      return;
    }
    // 1. Clean legacy block and circuit diagram photos from localStorage
    const local = localStorage.getItem('adyaan_project_media_aqi-system');
    if (local) {
      try {
        const items: StoredProjectMedia[] = JSON.parse(local);
        const filtered = items.filter(
          (m) =>
            !/block|circuit\s*diagram/i.test(m.title + ' ' + (m.caption || '')) &&
            m.id !== 'aqi-build'
        );
        localStorage.setItem('adyaan_project_media_aqi-system', JSON.stringify(filtered));
      } catch {}
    }

    // 2. Clean legacy block and circuit diagram photos from IndexedDB
    const db = await openDB();
    const tx = db.transaction('project_media', 'readwrite');
    const store = tx.objectStore('project_media');
    const index = store.index('projectId');
    const req = index.getAll('aqi-system');
    req.onsuccess = () => {
      const items: StoredProjectMedia[] = req.result || [];
      items.forEach((item) => {
        if (
          /block|circuit\s*diagram/i.test(item.title + ' ' + (item.caption || '')) ||
          item.id === 'aqi-build'
        ) {
          store.delete(item.id);
        }
      });
      if (typeof window !== 'undefined') {
        localStorage.setItem(migratedKey, 'true');
      }
    };
  } catch (e) {
    console.warn('Diagram purge error:', e);
  }
}

// Run legacy diagram cleanup once
if (typeof window !== 'undefined') {
  purgeLegacyDiagramPhotos();
}

export async function getProjectMediaFromDB(projectId: string): Promise<StoredProjectMedia[]> {
  try {
    const db = await openDB();
    return new Promise((resolve) => {
      const tx = db.transaction('project_media', 'readonly');
      const store = tx.objectStore('project_media');
      const index = store.index('projectId');
      const req = index.getAll(projectId);
      req.onsuccess = () => {
        let items: StoredProjectMedia[] = req.result || [];
        items = items.filter(
          (m) =>
            !/block|circuit\s*diagram/i.test(m.title + ' ' + (m.caption || '')) &&
            m.id !== 'aqi-build'
        );
        resolve(items);
      };
      req.onerror = () => {
        const local = localStorage.getItem(`adyaan_project_media_${projectId}`);
        let items: StoredProjectMedia[] = local ? JSON.parse(local) : [];
        items = items.filter(
          (m) =>
            !/block|circuit\s*diagram/i.test(m.title + ' ' + (m.caption || '')) &&
            m.id !== 'aqi-build'
        );
        resolve(items);
      };
    });
  } catch {
    const local = localStorage.getItem(`adyaan_project_media_${projectId}`);
    let items: StoredProjectMedia[] = local ? JSON.parse(local) : [];
    items = items.filter(
      (m) =>
        !/block|circuit\s*diagram/i.test(m.title + ' ' + (m.caption || '')) &&
        m.id !== 'aqi-build'
    );
    return items;
  }
}

export async function saveProjectMediaToDB(media: StoredProjectMedia): Promise<boolean> {
  try {
    const db = await openDB();
    return new Promise((resolve) => {
      const tx = db.transaction('project_media', 'readwrite');
      const store = tx.objectStore('project_media');
      store.put(media);
      tx.oncomplete = () => {
        window.dispatchEvent(new CustomEvent('project-media-updated', { detail: { projectId: media.projectId } }));
        resolve(true);
      };
      tx.onerror = () => resolve(false);
    });
  } catch {
    // LocalStorage fallback
    const key = `adyaan_project_media_${media.projectId}`;
    const existing: StoredProjectMedia[] = JSON.parse(localStorage.getItem(key) || '[]');
    const filtered = existing.filter((m) => m.id !== media.id);
    filtered.push(media);
    try {
      localStorage.setItem(key, JSON.stringify(filtered));
    } catch (e) {
      console.warn('Storage quota limit reached in localStorage:', e);
    }
    window.dispatchEvent(new CustomEvent('project-media-updated', { detail: { projectId: media.projectId } }));
    return true;
  }
}

export async function removeProjectMediaFromDB(id: string, projectId: string): Promise<void> {
  try {
    const db = await openDB();
    const tx = db.transaction('project_media', 'readwrite');
    const store = tx.objectStore('project_media');
    store.delete(id);
    tx.oncomplete = () => {
      window.dispatchEvent(new CustomEvent('project-media-updated', { detail: { projectId } }));
    };
  } catch {
    const key = `adyaan_project_media_${projectId}`;
    const existing: StoredProjectMedia[] = JSON.parse(localStorage.getItem(key) || '[]');
    const filtered = existing.filter((m) => m.id !== id);
    localStorage.setItem(key, JSON.stringify(filtered));
    window.dispatchEvent(new CustomEvent('project-media-updated', { detail: { projectId } }));
  }
}

// ===================== PROJECT DETAILS OVERRIDES =====================

export async function getProjectCustomDetails(projectId: string): Promise<ProjectCustomDetails | null> {
  try {
    const db = await openDB();
    return new Promise((resolve) => {
      const tx = db.transaction('project_overrides', 'readonly');
      const store = tx.objectStore('project_overrides');
      const req = store.get(projectId);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => {
        const local = localStorage.getItem(`adyaan_project_override_${projectId}`);
        resolve(local ? JSON.parse(local) : null);
      };
    });
  } catch {
    const local = localStorage.getItem(`adyaan_project_override_${projectId}`);
    return local ? JSON.parse(local) : null;
  }
}

export async function saveProjectCustomDetails(details: ProjectCustomDetails): Promise<boolean> {
  try {
    const db = await openDB();
    return new Promise((resolve) => {
      const tx = db.transaction('project_overrides', 'readwrite');
      const store = tx.objectStore('project_overrides');
      store.put({ ...details, updatedAt: new Date().toISOString() });
      tx.oncomplete = () => {
        window.dispatchEvent(new CustomEvent('project-details-updated', { detail: { projectId: details.projectId } }));
        resolve(true);
      };
      tx.onerror = () => resolve(false);
    });
  } catch {
    localStorage.setItem(`adyaan_project_override_${details.projectId}`, JSON.stringify(details));
    window.dispatchEvent(new CustomEvent('project-details-updated', { detail: { projectId: details.projectId } }));
    return true;
  }
}

export async function resetProjectCustomDetails(projectId: string): Promise<void> {
  try {
    const db = await openDB();
    const tx = db.transaction('project_overrides', 'readwrite');
    const store = tx.objectStore('project_overrides');
    store.delete(projectId);
    localStorage.removeItem(`adyaan_project_override_${projectId}`);
    tx.oncomplete = () => {
      window.dispatchEvent(new CustomEvent('project-details-updated', { detail: { projectId } }));
    };
  } catch {
    localStorage.removeItem(`adyaan_project_override_${projectId}`);
    window.dispatchEvent(new CustomEvent('project-details-updated', { detail: { projectId } }));
  }
}
