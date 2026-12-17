package com.urinightpro.game;

import android.app.Activity;
import android.util.Log;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import android.widget.FrameLayout;

import com.google.android.gms.ads.AdRequest;
import com.google.android.gms.ads.AdSize;
import com.google.android.gms.ads.AdView;
import com.google.android.gms.ads.LoadAdError;
import com.google.android.gms.ads.MobileAds;
import com.google.android.gms.ads.rewarded.RewardedAd;
import com.google.android.gms.ads.rewarded.RewardedAdLoadCallback;

/**
 * Minimal, dependency-light AdMob bridge for the WebView game.
 *
 * Exposed to the page as {@code window.AndroidAds} with three synchronous methods:
 * {@code showBanner()}, {@code hideBanner()} and {@code showRewarded()}. Every SDK call is
 * marshalled to the UI thread and wrapped in try/catch, so a missing Play Services install,
 * an unapproved AdMob account or a no-fill response can never crash the app process.
 * When the rewarded video completes, the page callback {@code window.__onAndroidReward()}
 * is invoked so the Free Boost can be granted.
 */
public class AndroidAdsBridge {

    private static final String TAG = "UrinightProAds";
    private static final String BANNER_UNIT_ID = "ca-app-pub-8854269216923512/2086753929";
    private static final String REWARDED_UNIT_ID = "ca-app-pub-8854269216923512/8307538184";

    private final Activity activity;
    private final WebView webView;

    private AdView bannerAd;
    private RewardedAd rewardedAd;
    private boolean sdkInitialized = false;
    private boolean rewardLoading = false;

    AndroidAdsBridge(Activity activity, WebView webView) {
        this.activity = activity;
        this.webView = webView;
    }

    /** Initializes the Mobile Ads SDK exactly once, on the UI thread, never fatally. */
    private void ensureSdk() {
        if (sdkInitialized) return;
        sdkInitialized = true;
        activity.runOnUiThread(() -> {
            try {
                MobileAds.initialize(activity);
            } catch (Throwable error) {
                Log.e(TAG, "Mobile Ads initialization failed", error);
            }
        });
    }

    @JavascriptInterface
    public void showBanner() {
        try {
            ensureSdk();
            activity.runOnUiThread(() -> {
                try {
                    if (bannerAd == null) {
                        bannerAd = new AdView(activity);
                        bannerAd.setAdUnitId(BANNER_UNIT_ID);
                        bannerAd.setAdSize(AdSize.BANNER);
                        FrameLayout.LayoutParams params = new FrameLayout.LayoutParams(
                            ViewGroup.LayoutParams.WRAP_CONTENT,
                            ViewGroup.LayoutParams.WRAP_CONTENT,
                            Gravity.BOTTOM | Gravity.CENTER_HORIZONTAL);
                        activity.addContentView(bannerAd, params);
                    }
                    bannerAd.setVisibility(View.VISIBLE);
                    bannerAd.loadAd(new AdRequest.Builder().build());
                } catch (Throwable error) {
                    Log.e(TAG, "Banner failed", error);
                }
            });
        } catch (Throwable error) {
            Log.e(TAG, "Banner bridge failed", error);
        }
    }

    @JavascriptInterface
    public void hideBanner() {
        try {
            activity.runOnUiThread(() -> {
                try {
                    if (bannerAd != null) bannerAd.setVisibility(View.GONE);
                } catch (Throwable error) {
                    Log.e(TAG, "Hide banner failed", error);
                }
            });
        } catch (Throwable error) {
            Log.e(TAG, "Hide banner bridge failed", error);
        }
    }

    @JavascriptInterface
    public void showRewarded() {
        try {
            ensureSdk();
            activity.runOnUiThread(() -> {
                try {
                    if (rewardedAd != null) {
                        showRewardedNow();
                        return;
                    }
                    if (rewardLoading) return;
                    rewardLoading = true;
                    RewardedAd.load(activity, REWARDED_UNIT_ID, new AdRequest.Builder().build(),
                        new RewardedAdLoadCallback() {
                            @Override
                            public void onAdLoaded(RewardedAd ad) {
                                rewardLoading = false;
                                rewardedAd = ad;
                                showRewardedNow();
                            }

                            @Override
                            public void onAdFailedToLoad(LoadAdError error) {
                                rewardLoading = false;
                                rewardedAd = null;
                                Log.w(TAG, "Rewarded ad failed to load: " + error);
                            }
                        });
                } catch (Throwable error) {
                    rewardLoading = false;
                    Log.e(TAG, "Rewarded load failed", error);
                }
            });
        } catch (Throwable error) {
            Log.e(TAG, "Rewarded bridge failed", error);
        }
    }

    private void showRewardedNow() {
        try {
            final RewardedAd ad = rewardedAd;
            if (ad == null) return;
            rewardedAd = null;
            ad.show(activity, rewardItem -> {
                try {
                    webView.post(() -> {
                        try {
                            webView.evaluateJavascript(
                                "window.__onAndroidReward && window.__onAndroidReward();", null);
                        } catch (Throwable error) {
                            Log.e(TAG, "Reward callback failed", error);
                        }
                    });
                } catch (Throwable error) {
                    Log.e(TAG, "Reward post failed", error);
                }
            });
        } catch (Throwable error) {
            Log.e(TAG, "Show rewarded failed", error);
        }
    }

    /** Releases native resources when the activity is destroyed. */
    void destroy() {
        try {
            activity.runOnUiThread(() -> {
                try {
                    if (bannerAd != null) {
                        bannerAd.destroy();
                        bannerAd = null;
                    }
                } catch (Throwable error) {
                    Log.e(TAG, "Banner destroy failed", error);
                }
            });
        } catch (Throwable error) {
            Log.e(TAG, "Banner destroy bridge failed", error);
        }
    }
}
