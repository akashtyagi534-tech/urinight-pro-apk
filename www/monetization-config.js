/* =========================================================
   URINIGHT PRO — SINGLE-FILE MONETIZATION & CLOUD CONFIG
   =========================================================
   Paste your real IDs below and flip the matching flag to true.
   Everything is optional: with empty values the game hides the
   related UI cleanly and stays fully playable offline.

   Ads:        adsEnabled + AdSense or AdMob IDs
   Payments:   upiId (UPI deep links for the VIP pack)
   Cloud save: firebaseEnabled + firebaseConfig
   ========================================================= */
(function (root) {
  'use strict';
  root.APP_CONFIG = {
    adsEnabled: false, // Set to true once real IDs are added
    adsensePublisherId: "", // e.g. "ca-pub-XXXXXXXXXXXXXXXX"
    adsenseBannerSlotId: "", // e.g. "1234567890"
    admobAppId: "", // e.g. "ca-app-pub-XXXXXXXXXXXXXXXX~YYYYYYYYYY"
    admobBannerUnitId: "",
    admobRewardedUnitId: "",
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
