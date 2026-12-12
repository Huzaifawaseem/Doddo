import firebaseConfig from '../../firebase-applet-config.json';
import { SiteContent } from '../data/defaultContent.ts';

declare global {
  interface Window {
    __ROYAL_BOOT__?: {
      configPromise?: Promise<any>;
      mediaPromises?: Record<string, Promise<any> | undefined>;
    };
  }
}

const FIRESTORE_BASE = `https://firestore.googleapis.com/v1/projects/${firebaseConfig.projectId}/databases/${firebaseConfig.firestoreDatabaseId}/documents`;

function decodeFirestoreValue(val: any): any {
  if (!val || typeof val !== 'object') return undefined;
  if ('stringValue' in val) return val.stringValue;
  if ('booleanValue' in val) return Boolean(val.booleanValue);
  if ('integerValue' in val) return Number(val.integerValue);
  if ('doubleValue' in val) return Number(val.doubleValue);
  if ('nullValue' in val) return null;
  if ('timestampValue' in val) return val.timestampValue;
  if ('arrayValue' in val) {
    const values = Array.isArray(val.arrayValue?.values) ? val.arrayValue.values : [];
    return values.map(decodeFirestoreValue);
  }
  if ('mapValue' in val) {
    const fields = val.mapValue?.fields || {};
    const out: Record<string, any> = {};
    for (const [k, v] of Object.entries(fields)) {
      out[k] = decodeFirestoreValue(v);
    }
    return out;
  }
  return undefined;
}

export function decodeFirestoreDoc(docJson: any): Record<string, any> | null {
  if (!docJson || !docJson.fields || typeof docJson.fields !== 'object') {
    return null;
  }
  const out: Record<string, any> = {};
  for (const [k, v] of Object.entries(docJson.fields)) {
    out[k] = decodeFirestoreValue(v);
  }
  return out;
}

export async function fetchPublishedConfigFromRest(preferBoot = false): Promise<SiteContent | null> {
  try {
    let rawJson: any = null;
    if (preferBoot && typeof window !== 'undefined' && window.__ROYAL_BOOT__?.configPromise) {
      const bootPromise = window.__ROYAL_BOOT__.configPromise;
      window.__ROYAL_BOOT__.configPromise = undefined;
      rawJson = await bootPromise;
    }
    if (!rawJson) {
      const res = await fetch(
        `${FIRESTORE_BASE}/site_config/published?key=${encodeURIComponent(firebaseConfig.apiKey)}`,
        { cache: 'no-store' }
      );
      if (!res.ok) return null;
      rawJson = await res.json();
    }
    const decoded = decodeFirestoreDoc(rawJson);
    if (!decoded?.contact || !decoded?.services) return null;
    const { updatedAt: _uAt, updatedBy: _uBy, ...sitePayload } = decoded;
    return sitePayload as SiteContent;
  } catch {
    return null;
  }
}

export async function fetchSiteMediaFromRest(mediaId: string): Promise<string | null> {
  try {
    let rawJson: any = null;
    const bootMediaMap = typeof window !== 'undefined' ? window.__ROYAL_BOOT__?.mediaPromises : undefined;
    const bootMediaPromise = bootMediaMap?.[mediaId];
    if (bootMediaMap && bootMediaPromise !== undefined) {
      delete bootMediaMap[mediaId];
      rawJson = await bootMediaPromise;
    }
    if (!rawJson) {
      const res = await fetch(
        `${FIRESTORE_BASE}/site_media/${encodeURIComponent(mediaId)}?key=${encodeURIComponent(firebaseConfig.apiKey)}`,
        { cache: 'no-store' }
      );
      if (!res.ok) return null;
      rawJson = await res.json();
    }
    const decoded = decodeFirestoreDoc(rawJson);
    return typeof decoded?.dataUrl === 'string' && decoded.dataUrl.startsWith('data:image/')
      ? decoded.dataUrl
      : null;
  } catch {
    return null;
  }
}
