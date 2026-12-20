window.SITE_CONFIG = {
  PREVIEW: true,
  APP_URL: "https://APP-URL-TBC",
  TELEGRAM_BOT: "https://t.me/revision_os",
  TELEGRAM_CONTACT: "https://t.me/Jz_2062",
  TELEGRAM_CHANNEL: "[CLIENT: channel link]"
};
// The static tag protects previews even when scripts are disabled.
if (!SITE_CONFIG.PREVIEW) {
  document.querySelector('meta[name="robots"][content="noindex"]')?.remove();
}
