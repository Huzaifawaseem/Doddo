import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
} from 'react';
import {
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  writeBatch,
} from 'firebase/firestore';
import { SiteContent, DEFAULT_SITE_CONTENT } from '../data/defaultContent.ts';
import {
  auth,
  db,
  handleFirestoreError,
  isOwnerUser,
  OperationType,
} from '../lib/firebase.ts';
import {
  fetchPublishedConfigFromRest,
  fetchSiteMediaFromRest,
} from '../lib/firestoreRest.ts';

export interface BookingEntry {
  id: string;
  name: string;
  phone: string;
  email?: string;
  service: string;
  therapist?: string;
  date: string;
  time?: string;
  message?: string;
  status?: string;
  createdAt: string;
}

interface ContentContextType {
  content: SiteContent;
  isContentLoading: boolean;
  isAdmin: boolean;
  hasActivePasscode: boolean;
  lastSyncError: string | null;
  clearSyncError: () => void;
  login: (password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  updateContent: (newContent: SiteContent, passcodeOverride?: string) => Promise<boolean>;
  uploadImage: (fileData: string, fileName: string) => Promise<string | null>;
  resetToDefault: (passcodeOverride?: string) => Promise<boolean>;
  saveBooking: (booking: BookingEntry) => void;
  refreshBookings: () => Promise<BookingEntry[]>;
}

const ContentContext = createContext<ContentContextType | undefined>(undefined);

const CONTENT_STORAGE_KEY = 'royal_site_content';
const AUTH_STORAGE_KEY = 'royal_admin_auth';
const BOOKINGS_STORAGE_KEY = 'royal_bookings';
const MEDIA_CACHE_STORAGE_KEY = 'royal_media_cache_v1';
const FSMEDIA_PREFIX = 'fsmedia:';
const PENDING_MEDIA_PLACEHOLDER =
  'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==';
const MAX_MEDIA_DATA_URL_LEN = 430000;
const ADMIN_PASS_SHA256 = 'b385d9ecee39fe284b0eeac3bd18a6003961054e016b96dd9642e1c3edce66e8';
const ADMIN_AUTHOR_ID = 'admin_huzaifa';

async function sha256Hex(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  const hashBuffer = await window.crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function rebrandLegacyText(value: unknown): any {
  if (typeof value === 'string') {
    if (value.startsWith('data:image/') || value.startsWith(FSMEDIA_PREFIX)) {
      return value;
    }
    return value
      .replace(/sabamassagecenterkarachi@gmail\.com/gi, 'royalmassagespakarachi@gmail.com')
      .replace(/Saba Massage Center Karachi/gi, 'Royal Massage Spa')
      .replace(/Saba Massage Center/gi, 'Royal Massage Spa')
      .replace(/Saba Massage/gi, 'Royal Massage Spa');
  }
  if (Array.isArray(value)) {
    return value.map(rebrandLegacyText);
  }
  if (value && typeof value === 'object') {
    const out: Record<string, any> = {};
    for (const [k, v] of Object.entries(value)) {
      out[k] = rebrandLegacyText(v);
    }
    return out;
  }
  return value;
}

function upgradeLegacyAssetUrls(rawContent: SiteContent): SiteContent {
  const raw = rebrandLegacyText(rawContent) as SiteContent;
  const bust = (url?: string) => {
    if (!url || !url.startsWith('/images/')) return url;
    const clean = url.split('?')[0].replace(/\.jpg$/i, '.webp');
    return `${clean}?v=hd3`;
  };
  return {
    ...raw,
    hero: {
      ...raw.hero,
      backgroundImage: bust(raw.hero?.backgroundImage) || raw.hero?.backgroundImage,
    },
    about: {
      ...raw.about,
      image: bust(raw.about?.image) || raw.about?.image,
    },
    cta: {
      ...raw.cta,
      backgroundImage: bust(raw.cta?.backgroundImage) || raw.cta?.backgroundImage,
    },
    testimonials: {
      ...raw.testimonials,
      image: bust(raw.testimonials?.image) || raw.testimonials?.image,
    },
    services: (raw.services || []).map((s) => ({
      ...s,
      image: bust(s.image) || s.image,
    })),
    therapists: (raw.therapists || []).map((t) => ({
      ...t,
      photo: bust(t.photo) || t.photo,
    })),
  };
}

function clip(val: unknown, maxLen: number, fallback = ''): string {
  const str = typeof val === 'string' ? val : String(val ?? fallback);
  return str.length > maxLen ? str.slice(0, maxLen) : str;
}

function formatFriendlyFirestoreError(error: unknown, fallback: string): string {
  const raw = error instanceof Error ? error.message : String(error ?? fallback);
  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.error === 'string') {
      if (parsed.error.toLowerCase().includes('permission') || parsed.error.toLowerCase().includes('insufficient')) {
        return 'Admin verification required or rejected by server. Please re-enter your admin password to publish live.';
      }
      return parsed.error;
    }
  } catch {
    // Not JSON
  }
  if (raw.toLowerCase().includes('permission') || raw.toLowerCase().includes('insufficient')) {
    return 'Admin verification required. Please re-enter your admin password to publish live.';
  }
  return raw || fallback;
}

function encodeCanvasImage(
  img: HTMLImageElement,
  maxDim: number,
  quality: number,
  forceJpeg = false
): {
  dataUrl: string;
  mimeType: 'image/webp' | 'image/jpeg';
} {
  let { width, height } = img;
  if (width > maxDim || height > maxDim) {
    if (width >= height) {
      height = Math.max(1, Math.round((height * maxDim) / width));
      width = maxDim;
    } else {
      width = Math.max(1, Math.round((width * maxDim) / height));
      height = maxDim;
    }
  }
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return { dataUrl: '', mimeType: 'image/jpeg' };
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, width, height);

  if (!forceJpeg) {
    const webpUrl = canvas.toDataURL('image/webp', quality);
    if (webpUrl.startsWith('data:image/webp;base64,')) {
      return { dataUrl: webpUrl, mimeType: 'image/webp' };
    }
  }
  return { dataUrl: canvas.toDataURL('image/jpeg', quality), mimeType: 'image/jpeg' };
}

function compressImageDataUrl(dataUrl: string): Promise<{
  dataUrl: string;
  mimeType: 'image/webp' | 'image/jpeg' | 'image/png';
}> {
  return new Promise((resolve) => {
    if (!dataUrl.startsWith('data:image/')) {
      resolve({ dataUrl, mimeType: 'image/webp' });
      return;
    }
    const img = new Image();
    img.onload = () => {
      const steps: Array<[number, number]> = [
        [1080, 0.84],
        [960, 0.75],
        [800, 0.68],
        [680, 0.58],
        [560, 0.5],
        [460, 0.45],
        [360, 0.4],
      ];
      let best = encodeCanvasImage(img, 1080, 0.84);
      for (const [dim, q] of steps) {
        const candidate = encodeCanvasImage(img, dim, q);
        if (candidate.dataUrl) {
          best = candidate;
          if (candidate.dataUrl.length <= MAX_MEDIA_DATA_URL_LEN) {
            break;
          }
        }
      }
      if (!best.dataUrl || best.dataUrl.length > MAX_MEDIA_DATA_URL_LEN) {
        const fallbackJpeg = encodeCanvasImage(img, 320, 0.35, true);
        if (fallbackJpeg.dataUrl && (!best.dataUrl || fallbackJpeg.dataUrl.length < best.dataUrl.length)) {
          best = fallbackJpeg;
        }
      }
      resolve(
        best.dataUrl
          ? best
          : { dataUrl, mimeType: dataUrl.startsWith('data:image/png') ? 'image/png' : 'image/jpeg' }
      );
    };
    img.onerror = () =>
      resolve({ dataUrl, mimeType: dataUrl.startsWith('data:image/png') ? 'image/png' : 'image/jpeg' });
    img.src = dataUrl;
  });
}

function collectMediaIds(data: SiteContent): string[] {
  const ids = new Set<string>();
  const inspect = (val?: string) => {
    if (typeof val === 'string' && val.startsWith(FSMEDIA_PREFIX)) {
      const id = val.slice(FSMEDIA_PREFIX.length).trim();
      if (/^[a-zA-Z0-9_-]+$/.test(id)) {
        ids.add(id);
      }
    }
  };

  inspect(data.hero?.backgroundImage);
  inspect(data.about?.image);
  inspect(data.cta?.backgroundImage);
  inspect(data.testimonials?.image);
  for (const s of data.services || []) inspect(s.image);
  for (const t of data.therapists || []) inspect(t.photo);

  return Array.from(ids);
}

function collectPriorityMediaIds(data: SiteContent): string[] {
  const ids = new Set<string>();
  const inspect = (val?: string) => {
    if (typeof val === 'string' && val.startsWith(FSMEDIA_PREFIX)) {
      const id = val.slice(FSMEDIA_PREFIX.length).trim();
      if (/^[a-zA-Z0-9_-]+$/.test(id)) {
        ids.add(id);
      }
    }
  };

  inspect(data.hero?.backgroundImage);
  for (const t of (data.therapists || []).slice(0, 4)) {
    inspect(t.photo);
  }

  return Array.from(ids);
}

function applyMediaMapToContent(data: SiteContent, cache: Record<string, string>): SiteContent {
  const resolveUrl = (val?: string): string => {
    if (!val || !val.startsWith(FSMEDIA_PREFIX)) return val || '';
    const id = val.slice(FSMEDIA_PREFIX.length).trim();
    return cache[id] || PENDING_MEDIA_PLACEHOLDER;
  };

  return {
    ...data,
    hero: {
      ...data.hero,
      backgroundImage: resolveUrl(data.hero?.backgroundImage),
    },
    about: {
      ...data.about,
      image: resolveUrl(data.about?.image),
    },
    cta: {
      ...data.cta,
      backgroundImage: resolveUrl(data.cta?.backgroundImage),
    },
    testimonials: {
      ...data.testimonials,
      image: resolveUrl(data.testimonials?.image),
    },
    services: (data.services || []).map((s) => ({
      ...s,
      image: resolveUrl(s.image),
    })),
    therapists: (data.therapists || []).map((t) => ({
      ...t,
      photo: resolveUrl(t.photo),
    })),
  };
}

function sanitizeSiteConfigPayload(raw: SiteContent, authorId: string) {
  return {
    contact: {
      name: clip(raw.contact?.name || DEFAULT_SITE_CONTENT.contact.name, 120, 'Royal Massage Spa'),
      tagline: clip(raw.contact?.tagline, 300),
      phone: clip(raw.contact?.phone || DEFAULT_SITE_CONTENT.contact.phone, 40, '+92 322 2368393'),
      displayPhone: clip(raw.contact?.displayPhone || DEFAULT_SITE_CONTENT.contact.displayPhone, 40, '0322 2368393'),
      email: clip(raw.contact?.email, 160),
      address: clip(raw.contact?.address, 300),
      workingHours: clip(raw.contact?.workingHours, 200),
      whatsappUrl: clip(raw.contact?.whatsappUrl || DEFAULT_SITE_CONTENT.contact.whatsappUrl, 300, 'https://wa.me/923222368393'),
    },
    hero: {
      kicker: clip(raw.hero?.kicker, 120),
      title: clip(raw.hero?.title || DEFAULT_SITE_CONTENT.hero.title, 200, 'Royal Massage Spa'),
      subtitle: clip(raw.hero?.subtitle, 1000),
      ctaText: clip(raw.hero?.ctaText || 'Book Your Massage', 100, 'Book Your Massage'),
      secondaryCtaText: clip(raw.hero?.secondaryCtaText, 100),
      socialProofText: clip(raw.hero?.socialProofText, 300),
      backgroundImage: clip(raw.hero?.backgroundImage, 600),
    },
    about: {
      kicker: clip(raw.about?.kicker, 120),
      title: clip(raw.about?.title || DEFAULT_SITE_CONTENT.about.title, 200, 'About Us'),
      description: clip(raw.about?.description, 2000),
      image: clip(raw.about?.image, 600),
      badgeNumber: clip(raw.about?.badgeNumber, 40),
      badgeTitle: clip(raw.about?.badgeTitle, 120),
      badgeDesc: clip(raw.about?.badgeDesc, 600),
      stats: (raw.about?.stats || []).slice(0, 10).map((st) => ({
        label: clip(st.label, 80),
        value: clip(st.value, 60),
      })),
    },
    whyChooseUs: {
      kicker: clip(raw.whyChooseUs?.kicker, 120),
      title: clip(raw.whyChooseUs?.title || DEFAULT_SITE_CONTENT.whyChooseUs.title, 200, 'Why Choose Us'),
      subtitle: clip(raw.whyChooseUs?.subtitle, 1000),
      items: (raw.whyChooseUs?.items || []).slice(0, 12).map((item) => ({
        title: clip(item.title, 140),
        description: clip(item.description, 500),
      })),
    },
    services: (raw.services || DEFAULT_SITE_CONTENT.services).slice(0, 30).map((s) => ({
      id: clip(s.id, 80),
      title: clip(s.title, 160),
      slug: clip(s.slug, 160),
      shortDesc: clip(s.shortDesc, 600),
      fullDesc: clip(s.fullDesc, 1500),
      duration: clip(s.duration, 60),
      type: clip(s.type, 100),
      focusArea: clip(s.focusArea, 100),
      price: Number(s.price) || 0,
      priceFormatted: clip(s.priceFormatted, 60),
      image: clip(s.image, 600),
      category: s.category || 'relaxation',
      benefits: (s.benefits || []).slice(0, 12).map((b) => clip(b, 200)),
      whatToExpect: clip(s.whatToExpect, 1200),
    })),
    therapists: (raw.therapists || []).slice(0, 30).map((t) => ({
      id: clip(t.id, 80),
      name: clip(t.name, 120),
      age: Number(t.age) || 23,
      location: clip(t.location || 'DHA Phase 5, Karachi', 160),
      role: clip(t.role, 160),
      specialty: clip(t.specialty, 160),
      experience: clip(t.experience, 60),
      serviceMode: clip(t.serviceMode || 'Incall / Out', 60),
      available: t.available !== false,
      isTopRated: Boolean(t.isTopRated),
      isNew: Boolean(t.isNew),
      isSpecialDeal: t.isSpecialDeal !== false,
      photo: clip(t.photo, 600),
      bio: clip(t.bio, 600),
    })),
    testimonials: {
      kicker: clip(raw.testimonials?.kicker, 120),
      title: clip(raw.testimonials?.title || DEFAULT_SITE_CONTENT.testimonials.title, 200, 'Testimonials'),
      image: clip(raw.testimonials?.image, 600),
      tagline: clip(raw.testimonials?.tagline, 300),
      items: (raw.testimonials?.items || []).slice(0, 30).map((item) => ({
        id: clip(item.id, 80),
        quote: clip(item.quote, 800),
        author: clip(item.author, 100),
        location: clip(item.location, 120),
        verified: Boolean(item.verified),
      })),
    },
    howItWorks: {
      kicker: clip(raw.howItWorks?.kicker, 120),
      title: clip(raw.howItWorks?.title || DEFAULT_SITE_CONTENT.howItWorks.title, 200, 'How It Works'),
      subtitle: clip(raw.howItWorks?.subtitle, 1000),
      steps: (raw.howItWorks?.steps || []).slice(0, 12).map((step) => ({
        number: clip(step.number, 20),
        title: clip(step.title, 140),
        description: clip(step.description, 500),
      })),
    },
    faq: {
      kicker: clip(raw.faq?.kicker, 120),
      title: clip(raw.faq?.title || DEFAULT_SITE_CONTENT.faq.title, 200, 'FAQ'),
      subtitle: clip(raw.faq?.subtitle, 1000),
      items: (raw.faq?.items || []).slice(0, 30).map((item) => ({
        id: clip(item.id, 80),
        question: clip(item.question, 300),
        answer: clip(item.answer, 1200),
      })),
    },
    cta: {
      kicker: clip(raw.cta?.kicker, 120),
      title: clip(raw.cta?.title || DEFAULT_SITE_CONTENT.cta.title, 200, 'Relax Your Body'),
      subtitle: clip(raw.cta?.subtitle, 1000),
      buttonText: clip(raw.cta?.buttonText || 'Book Your Massage', 100, 'Book Your Massage'),
      backgroundImage: clip(raw.cta?.backgroundImage, 600),
    },
    updatedAt: serverTimestamp(),
    updatedBy: authorId,
  };
}

export const ContentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const mediaCacheRef = useRef<Record<string, string>>({});
  const reverseMediaRef = useRef<Map<string, string>>(new Map());
  const pendingMediaNamesRef = useRef<Map<string, string>>(new Map());
  const adminPasscodeRef = useRef<string | null>(null);
  const syncGenerationRef = useRef<number>(0);
  const lastFingerprintRef = useRef<string | null>(null);

  // Clear legacy localStorage content/media caches so visitors always render live database content
  useEffect(() => {
    try {
      localStorage.removeItem(CONTENT_STORAGE_KEY);
      localStorage.removeItem('saba_site_content');
      localStorage.removeItem(MEDIA_CACHE_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const [content, setContent] = useState<SiteContent>(() => upgradeLegacyAssetUrls(DEFAULT_SITE_CONTENT));
  const [isContentLoading, setIsContentLoading] = useState<boolean>(true);

  const [isAdmin, setIsAdmin] = useState<boolean>(() => {
    return (
      localStorage.getItem(AUTH_STORAGE_KEY) === 'true' ||
      localStorage.getItem('saba_admin_auth') === 'true'
    );
  });
  const [hasActivePasscode, setHasActivePasscode] = useState<boolean>(false);
  const [lastSyncError, setLastSyncError] = useState<string | null>(null);

  const clearSyncError = useCallback(() => {
    setLastSyncError(null);
  }, []);

  const fetchMissingMediaIds = useCallback(async (ids: string[]): Promise<boolean> => {
    const missingIds = ids.filter((id) => !mediaCacheRef.current[id]);
    if (missingIds.length === 0) return false;

    let loadedAny = false;
    await Promise.all(
      missingIds.map(async (id) => {
        const mediaPath = `site_media/${id}`;
        try {
          let dataUrl = await fetchSiteMediaFromRest(id);
          if (!dataUrl) {
            const mediaRef = doc(db, 'site_media', id);
            let snap = await getDocFromServer(mediaRef).catch(() => null);
            if (!snap) {
              snap = await getDoc(mediaRef);
            }
            if (snap.exists()) {
              const data = snap.data() as { dataUrl?: string };
              if (data?.dataUrl) {
                dataUrl = data.dataUrl;
              }
            }
          }
          if (dataUrl) {
            mediaCacheRef.current[id] = dataUrl;
            reverseMediaRef.current.set(dataUrl, `${FSMEDIA_PREFIX}${id}`);
            loadedAny = true;
          }
        } catch (error) {
          console.error(`Failed loading media asset ${mediaPath}:`, error);
        }
      })
    );
    return loadedAny;
  }, []);

  const applyServerSnapshotData = useCallback(
    async (rawData: Record<string, any> | undefined, activeCheck: () => boolean) => {
      if (!rawData?.contact || !rawData?.services) {
        if (activeCheck()) setIsContentLoading(false);
        return false;
      }
      const { updatedAt: _uAt, updatedBy: _uBy, ...sitePayload } = rawData;
      const upgraded = upgradeLegacyAssetUrls(sitePayload as SiteContent);
      const fingerprint = JSON.stringify(upgraded);

      if (lastFingerprintRef.current === fingerprint) {
        if (activeCheck()) setIsContentLoading(false);
        return true;
      }

      const gen = ++syncGenerationRef.current;
      const priorityIds = collectPriorityMediaIds(upgraded);
      const allIds = collectMediaIds(upgraded);
      const remainingIds = allIds.filter((id) => !priorityIds.includes(id));

      await fetchMissingMediaIds(priorityIds);
      if (!activeCheck() || gen !== syncGenerationRef.current) return false;

      lastFingerprintRef.current = fingerprint;
      setContent(applyMediaMapToContent(upgraded, mediaCacheRef.current));
      setIsContentLoading(false);

      if (remainingIds.length > 0) {
        void fetchMissingMediaIds(remainingIds).then((loadedAny) => {
          if (loadedAny && activeCheck() && gen === syncGenerationRef.current) {
            setContent(applyMediaMapToContent(upgraded, mediaCacheRef.current));
          }
        });
      }

      return true;
    },
    [fetchMissingMediaIds]
  );

  // Fast REST prefetch + real-time Firestore listener on published storefront configuration for ALL visitors
  useEffect(() => {
    let active = true;
    const configPath = 'site_config/published';
    const docRef = doc(db, 'site_config', 'published');

    const fetchLatestFromServer = async (preferBoot = false) => {
      try {
        const restPayload = await fetchPublishedConfigFromRest(preferBoot);
        if (!active) return;
        if (restPayload) {
          await applyServerSnapshotData(restPayload as Record<string, any>, () => active);
          return;
        }
        const serverSnap = await getDocFromServer(docRef);
        if (!active) return;
        if (serverSnap.exists()) {
          await applyServerSnapshotData(serverSnap.data() as Record<string, any>, () => active);
        } else {
          setIsContentLoading(false);
        }
      } catch (err) {
        console.error('Server fetch failed, falling back to listener:', err);
        if (active) {
          setIsContentLoading(false);
        }
      }
    };

    void fetchLatestFromServer(true);

    const unsubscribe = onSnapshot(
      docRef,
      (snapshot) => {
        if (!active) return;
        // Ignore stale local cache snapshots so visitors only see authoritative database updates
        if (snapshot.metadata.fromCache) return;
        if (!snapshot.exists()) {
          setIsContentLoading(false);
          return;
        }
        void applyServerSnapshotData(snapshot.data() as Record<string, any>, () => active);
      },
      (error) => {
        if (active) setIsContentLoading(false);
        handleFirestoreError(error, OperationType.GET, configPath);
      }
    );

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && active) {
        void fetchLatestFromServer(false);
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      active = false;
      unsubscribe();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [applyServerSnapshotData]);

  // Atomically commit uploaded image to /site_media/{mediaId} using the password-verified gate
  const uploadDataUrlToCloudMedia = useCallback(
    async (rawDataUrl: string, fileName: string, passcode: string): Promise<string> => {
      const { dataUrl, mimeType } = await compressImageDataUrl(rawDataUrl);
      if (!dataUrl.startsWith('data:image/') || dataUrl.length > 480000) {
        throw new Error('Image format is unsupported or file is too large. Please upload a JPG, PNG, or WebP photo.');
      }
      const existingToken = reverseMediaRef.current.get(dataUrl);
      if (existingToken) {
        return existingToken;
      }

      const mediaId = `media_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      const token = `${FSMEDIA_PREFIX}${mediaId}`;
      const mediaPath = `site_media/${mediaId}`;

      try {
        const batch = writeBatch(db);
        batch.set(doc(db, 'admin_gates', 'current'), {
          passcode,
          updatedAt: serverTimestamp(),
        });
        batch.set(doc(db, 'site_media', mediaId), {
          dataUrl,
          fileName: clip(fileName || 'spa-image.webp', 200, 'spa-image.webp'),
          mimeType,
          createdBy: ADMIN_AUTHOR_ID,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        await batch.commit();
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, mediaPath);
      }

      mediaCacheRef.current[mediaId] = dataUrl;
      reverseMediaRef.current.set(dataUrl, token);

      return token;
    },
    []
  );

  // Dehydrate base64 strings into compact fsmedia:<id> tokens before publishing site_config/published
  const dehydrateContentMedia = useCallback(
    async (rawContent: SiteContent, passcode: string): Promise<SiteContent> => {
      const convertUrl = async (url?: string, fallbackName = 'image.webp'): Promise<string> => {
        if (!url) return '';
        if (url.startsWith(FSMEDIA_PREFIX)) return url;
        const cachedToken = reverseMediaRef.current.get(url);
        if (cachedToken) return cachedToken;
        if (url.startsWith('data:image/')) {
          const originalName = pendingMediaNamesRef.current.get(url) || fallbackName;
          return uploadDataUrlToCloudMedia(url, originalName, passcode);
        }
        return url;
      };

      const heroBg = await convertUrl(rawContent.hero?.backgroundImage, 'hero.webp');
      const aboutImg = await convertUrl(rawContent.about?.image, 'about.webp');
      const ctaBg = await convertUrl(rawContent.cta?.backgroundImage, 'cta.webp');
      const testImg = await convertUrl(rawContent.testimonials?.image, 'testimonials.webp');

      const services = await Promise.all(
        (rawContent.services || []).map(async (s, idx) => ({
          ...s,
          image: await convertUrl(s.image, `service-${idx + 1}.webp`),
        }))
      );

      const therapists = await Promise.all(
        (rawContent.therapists || []).map(async (t, idx) => ({
          ...t,
          photo: await convertUrl(t.photo, `therapist-${idx + 1}.webp`),
        }))
      );

      return {
        ...rawContent,
        hero: { ...rawContent.hero, backgroundImage: heroBg },
        about: { ...rawContent.about, image: aboutImg },
        cta: { ...rawContent.cta, backgroundImage: ctaBg },
        testimonials: { ...rawContent.testimonials, image: testImg },
        services,
        therapists,
      };
    },
    [uploadDataUrlToCloudMedia]
  );

  const login = useCallback(async (password: string): Promise<{ success: boolean; error?: string }> => {
    const trimmed = password.trim();
    if (!trimmed) {
      return { success: false, error: 'Please enter the admin password.' };
    }
    const digest = await sha256Hex(trimmed);
    if (digest === ADMIN_PASS_SHA256) {
      adminPasscodeRef.current = trimmed;
      setHasActivePasscode(true);
      setIsAdmin(true);
      setLastSyncError(null);
      localStorage.setItem(AUTH_STORAGE_KEY, 'true');
      return { success: true };
    }
    return { success: false, error: 'Incorrect admin password.' };
  }, []);

  const logout = useCallback(() => {
    adminPasscodeRef.current = null;
    setHasActivePasscode(false);
    setIsAdmin(false);
    setLastSyncError(null);
    localStorage.removeItem(AUTH_STORAGE_KEY);
    localStorage.removeItem('saba_admin_auth');
  }, []);

  const updateContent = useCallback(
    async (newContent: SiteContent, passcodeOverride?: string): Promise<boolean> => {
      clearSyncError();

      let passcode = passcodeOverride?.trim() || adminPasscodeRef.current;
      if (!passcode) {
        setLastSyncError('Please enter your admin password to publish these updates live to all visitors.');
        return false;
      }

      if (passcodeOverride) {
        const digest = await sha256Hex(passcode);
        if (digest !== ADMIN_PASS_SHA256) {
          setLastSyncError('Incorrect admin password.');
          return false;
        }
        adminPasscodeRef.current = passcode;
        setHasActivePasscode(true);
      }

      const configPath = 'site_config/published';
      try {
        const dehydrated = await dehydrateContentMedia(newContent, passcode);
        const payload = sanitizeSiteConfigPayload(dehydrated, ADMIN_AUTHOR_ID);

        const batch = writeBatch(db);
        batch.set(doc(db, 'admin_gates', 'current'), {
          passcode,
          updatedAt: serverTimestamp(),
        });
        batch.set(doc(db, 'site_config', 'published'), payload);
        await batch.commit();

        const gen = ++syncGenerationRef.current;
        const upgradedCommitted = upgradeLegacyAssetUrls(dehydrated);
        lastFingerprintRef.current = JSON.stringify(upgradedCommitted);
        const hydratedCommitted = applyMediaMapToContent(upgradedCommitted, mediaCacheRef.current);
        if (gen === syncGenerationRef.current) {
          setContent(hydratedCommitted);
        }
        return true;
      } catch (error) {
        const friendlyMsg = formatFriendlyFirestoreError(
          error,
          'Failed to publish live updates to Firestore.'
        );
        setLastSyncError(friendlyMsg);
        handleFirestoreError(error, OperationType.WRITE, configPath);
      }
    },
    [clearSyncError, dehydrateContentMedia]
  );

  const uploadImage = useCallback(
    async (fileData: string, fileName: string): Promise<string | null> => {
      clearSyncError();
      const { dataUrl } = await compressImageDataUrl(fileData);
      pendingMediaNamesRef.current.set(dataUrl, fileName);

      const passcode = adminPasscodeRef.current;
      if (passcode) {
        try {
          await uploadDataUrlToCloudMedia(dataUrl, fileName, passcode);
        } catch (err: unknown) {
          setLastSyncError(
            formatFriendlyFirestoreError(
              err,
              'Image compressed locally; click Save All Changes to publish live.'
            )
          );
        }
      }

      return dataUrl;
    },
    [clearSyncError, uploadDataUrlToCloudMedia]
  );

  const resetToDefault = useCallback(
    async (passcodeOverride?: string): Promise<boolean> => {
      clearSyncError();
      const passcode = passcodeOverride?.trim() || adminPasscodeRef.current;
      if (!passcode) {
        setLastSyncError('Please log out and enter your admin password again to reset live site content.');
        return false;
      }

      const defaults = upgradeLegacyAssetUrls(DEFAULT_SITE_CONTENT);
      const configPath = 'site_config/published';
      try {
        const payload = sanitizeSiteConfigPayload(defaults, ADMIN_AUTHOR_ID);
        const batch = writeBatch(db);
        batch.set(doc(db, 'admin_gates', 'current'), {
          passcode,
          updatedAt: serverTimestamp(),
        });
        batch.set(doc(db, 'site_config', 'published'), payload);
        await batch.commit();

        const gen = ++syncGenerationRef.current;
        lastFingerprintRef.current = JSON.stringify(defaults);
        if (gen === syncGenerationRef.current) {
          setContent(defaults);
        }
        return true;
      } catch (error) {
        setLastSyncError(
          formatFriendlyFirestoreError(error, 'Failed to reset live site content.')
        );
        handleFirestoreError(error, OperationType.WRITE, configPath);
      }
    },
    [clearSyncError]
  );

  const saveBooking = useCallback((booking: BookingEntry) => {
    try {
      const existingRaw = localStorage.getItem(BOOKINGS_STORAGE_KEY);
      const existing: BookingEntry[] = existingRaw ? JSON.parse(existingRaw) : [];
      const updated = [booking, ...existing.filter((b) => b.id !== booking.id)];
      localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error('Failed to save booking locally:', e);
    }

    const docId = clip(booking.id.replace(/[^a-zA-Z0-9_-]/g, '-'), 40, `RMS-${Date.now()}`);
    const bookingPath = `bookings/${docId}`;
    const payload: Record<string, any> = {
      id: clip(booking.id, 40, docId),
      name: clip(booking.name, 120, 'Guest'),
      phone: clip(booking.phone, 40, '0000000'),
      service: clip(booking.service, 160, 'Full Body Massage'),
      date: clip(booking.date, 40, new Date().toISOString().split('T')[0]),
      status: 'Pending',
      createdAt: serverTimestamp(),
    };
    if (booking.email) payload.email = clip(booking.email, 160);
    if (booking.therapist) payload.therapist = clip(booking.therapist, 120);
    if (booking.time) payload.time = clip(booking.time, 40);
    if (booking.message) payload.message = clip(booking.message, 1000);

    setDoc(doc(db, 'bookings', docId), payload).catch((err) => {
      console.error(`Firestore booking write failed (${bookingPath}):`, err);
    });
  }, []);

  const refreshBookings = useCallback(async (): Promise<BookingEntry[]> => {
    let localBookings: BookingEntry[] = [];
    try {
      const existingRaw =
        localStorage.getItem(BOOKINGS_STORAGE_KEY) ||
        localStorage.getItem('saba_bookings');
      if (existingRaw) localBookings = JSON.parse(existingRaw);
    } catch {
      localBookings = [];
    }

    if (!isOwnerUser(auth.currentUser)) {
      return localBookings;
    }

    const bookingsPath = 'bookings';
    try {
      const q = query(
        collection(db, bookingsPath),
        orderBy('createdAt', 'desc'),
        limit(100)
      );
      const snap = await getDocs(q);
      const cloudBookings: BookingEntry[] = snap.docs.map((d) => {
        const data = d.data() as Record<string, any>;
        const ts = data.createdAt;
        const createdAtIso =
          ts instanceof Timestamp
            ? ts.toDate().toISOString()
            : typeof ts === 'string'
              ? ts
              : new Date().toISOString();
        return {
          id: data.id || d.id,
          name: data.name || '',
          phone: data.phone || '',
          email: data.email || '',
          service: data.service || '',
          therapist: data.therapist || '',
          date: data.date || '',
          time: data.time || '',
          message: data.message || '',
          status: data.status || 'Pending',
          createdAt: createdAtIso,
        };
      });

      const seen = new Set(cloudBookings.map((b) => b.id));
      return [...cloudBookings, ...localBookings.filter((b) => !seen.has(b.id))];
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, bookingsPath);
    }
  }, []);

  const contextValue = useMemo(
    () => ({
      content,
      isContentLoading,
      isAdmin,
      hasActivePasscode,
      lastSyncError,
      clearSyncError,
      login,
      logout,
      updateContent,
      uploadImage,
      resetToDefault,
      saveBooking,
      refreshBookings,
    }),
    [
      content,
      isContentLoading,
      isAdmin,
      hasActivePasscode,
      lastSyncError,
      clearSyncError,
      login,
      logout,
      updateContent,
      uploadImage,
      resetToDefault,
      saveBooking,
      refreshBookings,
    ]
  );

  return (
    <ContentContext.Provider value={contextValue}>
      {children}
    </ContentContext.Provider>
  );
};

export const useContent = () => {
  const context = useContext(ContentContext);
  if (!context) {
    throw new Error('useContent must be used within a ContentProvider');
  }
  return context;
};
