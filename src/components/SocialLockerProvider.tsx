import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import {
  SocialLockerSection,
  SocialLockerSettings,
  DEFAULT_SOCIAL_LOCKER_SETTINGS,
  useSocialLockerSettings,
  hasUnlockedSocialLocker,
} from '@/hooks/useSocialLocker';
import { FollowToUnlockModal } from './FollowToUnlockModal';

export interface LockerRequest {
  url?: string;
  title?: string;
  section: SocialLockerSection;
  onUnlocked?: () => void;
  isPreview?: boolean;
}

interface SocialLockerContextValue {
  settings: SocialLockerSettings;
  shouldLock: (section: SocialLockerSection) => boolean;
  /**
   * Jika item perlu dikunci, buka modal Follow-to-Unlock dan kembalikan true.
   * Jika sudah terbuka/tidak dikunci, kembalikan false.
   */
  interceptClick: (
    e: React.MouseEvent | undefined,
    request: LockerRequest
  ) => boolean;
  openPreview: (customSettings?: SocialLockerSettings) => void;
}

const SocialLockerContext = createContext<SocialLockerContextValue>({
  settings: DEFAULT_SOCIAL_LOCKER_SETTINGS,
  shouldLock: () => false,
  interceptClick: () => false,
  openPreview: () => {},
});

export function SocialLockerProvider({ children }: { children: ReactNode }) {
  const { settings } = useSocialLockerSettings();
  const [activeRequest, setActiveRequest] = useState<LockerRequest | null>(null);
  const [previewSettings, setPreviewSettings] = useState<SocialLockerSettings | null>(null);

  const shouldLock = useCallback(
    (section: SocialLockerSection): boolean => {
      if (!settings.is_enabled) return false;
      if (!settings.enabled_sections?.[section]) return false;
      const activeChannels = (settings.channels || []).filter((c) => c.enabled && c.url.trim());
      if (activeChannels.length === 0) return false;
      if (hasUnlockedSocialLocker(settings.remember_days)) return false;
      return true;
    },
    [settings]
  );

  const interceptClick = useCallback(
    (e: React.MouseEvent | undefined, request: LockerRequest): boolean => {
      if (!request.isPreview && !shouldLock(request.section)) {
        request.onUnlocked?.();
        return false;
      }
      if (e) {
        e.preventDefault();
      }
      setPreviewSettings(null);
      setActiveRequest(request);
      return true;
    },
    [shouldLock]
  );

  const openPreview = useCallback((customSettings?: SocialLockerSettings) => {
    setPreviewSettings(customSettings || null);
    setActiveRequest({
      url: 'https://pakhusnul.id',
      title: 'Contoh File / Aplikasi Gratis (Preview)',
      section: 'free_resources',
      isPreview: true,
    });
  }, []);

  const handleClose = useCallback(() => {
    setActiveRequest(null);
    setPreviewSettings(null);
  }, []);

  return (
    <SocialLockerContext.Provider
      value={{ settings, shouldLock, interceptClick, openPreview }}
    >
      {children}
      <FollowToUnlockModal
        isOpen={!!activeRequest}
        onClose={handleClose}
        settings={previewSettings || settings}
        targetUrl={activeRequest?.url}
        itemTitle={activeRequest?.title}
        onUnlocked={activeRequest?.onUnlocked}
        isPreview={activeRequest?.isPreview}
      />
    </SocialLockerContext.Provider>
  );
}

export function useSocialLocker() {
  return useContext(SocialLockerContext);
}
