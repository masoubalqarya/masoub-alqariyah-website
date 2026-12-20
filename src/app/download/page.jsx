import { headers } from "next/headers";
import { redirect } from "next/navigation";
import DownloadLanding from "./DownloadLanding";

const DEFAULT_APP_STORE_URL = "https://apps.apple.com/sa/app/masoub-al-qarya/id6824637769";
const DEFAULT_GOOGLE_PLAY_URL = "https://play.google.com/store/apps/details?id=com.masoubalqariyah.www";

export const metadata = {
  title: "تحميل التطبيق | Download Masoub AlQarya",
};

function storeUrl(configuredUrl, fallback) {
  try {
    const url = new URL(configuredUrl ?? fallback);
    if (url.origin === new URL(fallback).origin && !url.username && !url.password) {
      return url.href;
    }
  } catch {
    // Invalid deployment settings should not break the printed QR code.
  }
  return fallback;
}

export default async function DownloadPage() {
  const requestHeaders = await headers();
  const userAgent = requestHeaders.get("user-agent") ?? "";
  const platform = requestHeaders.get("sec-ch-ua-platform")?.replaceAll('"', "").toLowerCase();
  const appStoreUrl = storeUrl(process.env.APP_STORE_URL, DEFAULT_APP_STORE_URL);
  const googlePlayUrl = storeUrl(process.env.GOOGLE_PLAY_URL, DEFAULT_GOOGLE_PLAY_URL);

  // Older Windows Phone browsers included both iPhone and Android in their UA.
  if (!/Windows Phone/i.test(userAgent)) {
    if (platform === "ios" || /\b(iPhone|iPad|iPod)\b/i.test(userAgent)) redirect(appStoreUrl);
    if (platform === "android" || /\bAndroid\b/i.test(userAgent)) redirect(googlePlayUrl);
  }

  return <DownloadLanding appStoreUrl={appStoreUrl} googlePlayUrl={googlePlayUrl} />;
}
