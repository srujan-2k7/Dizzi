export function haptic(pattern = '12') {
  try {
    const raw = localStorage.getItem('dizzi_settings_v1');
    if (raw && JSON.parse(raw).hapticsEnabled === false) return;
  } catch {}
  (window as any).DizziAndroid?.vibrate?.(pattern);
}
export function syncNotifications(settings: any, quote: any) {
  (window as any).DizziAndroid?.syncNotifications?.(
    !!settings.notificationsEnabled,
    !!settings.randomNudges,
    settings.dailyQuoteTime || '08:00',
    quote?.text || '',
    quote?.author || ''
  );
}
