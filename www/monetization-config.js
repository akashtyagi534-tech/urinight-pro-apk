/* =========================================================
   URINIGHT PRO — SINGLE-FILE MONETIZATION & CLOUD CONFIG
   =========================================================
   Paste your real IDs below and flip the matching flag to true.
   Everything is optional: with empty values the game hides the
   related UI cleanly and stays fully playable offline.

   Ads:        adsEnabled + AdSense (web) or AdMob (Android)
   Payments:   upiId (UPI deep links for the VIP pack)
   Cloud save: firebaseEnabled + firebaseConfig
   ========================================================= */
(function (root) {
  'use strict';

  /* Google AdMob (native Android). testMode must stay false in production. */
  const admob = {
    enabled: true,
    appId: "ca-app-pub-8854269216923512~5531174916",
    bannerId: "ca-app-pub-8854269216923512/2086753929",
    rewardedId: "ca-app-pub-8854269216923512/8307538184",
    testMode: false
  };

  /* Google AdSense (web). Add a banner slot id to enable the H5 banner. */
  const adsense = {
    publisherId: "ca-pub-8854269216923512",
    bannerSlotId: ""
  };

  root.APP_CONFIG = {
    adsEnabled: true,
    adsensePublisherId: adsense.publisherId,
    adsenseBannerSlotId: adsense.bannerSlotId,
    admobAppId: admob.appId,
    admobBannerUnitId: admob.bannerId,
    admobRewardedUnitId: admob.rewardedId,
    admob: admob,
    adsense: adsense,
    upiId: "", // e.g. "yourname@ybl"
    merchantName: "Urinight Pro Store",
    firebaseEnabled: false, // Set to true once the Firebase web config is added
    firebaseConfig: {
      apiKey: "",
      authDomain: "",
      projectId: "",
      appId: ""
    }
  };

  /* Backwards-friendly alias: older docs called this MONETIZATION_CONFIG. */
  root.MONETIZATION_CONFIG = root.APP_CONFIG;
})(typeof window !== 'undefined' ? window : globalThis);
