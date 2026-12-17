package com.urinightpro.game;

import android.annotation.SuppressLint;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.os.Looper;
import android.util.Log;
import android.view.View;
import android.view.WindowManager;
import android.webkit.WebSettings;
import android.webkit.WebView;

import androidx.activity.OnBackPressedCallback;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import androidx.lifecycle.DefaultLifecycleObserver;
import androidx.lifecycle.LifecycleOwner;

import com.getcapacitor.BridgeActivity;

/**
 * Native shell for Urinight Pro.
 * Landscape, full-screen immersive, hardware-accelerated WebView with Web Audio enabled.
 */
public class MainActivity extends BridgeActivity {

    private static final String TAG = "UrinightPro";

    private OnBackPressedCallback backCallback;
    private AndroidAdsBridge adsBridge;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        installAdCrashGuard();
        super.onCreate(savedInstanceState);
        setupWindow();
        setupWebView();
        setupBackHandling();
        setupLifecycle();
    }

    /**
     * Belt-and-braces guard for the Google Mobile Ads SDK: an unapproved AdMob account,
     * missing Play Services or a stripped class must never take the game down. Only
     * ad-related failures are swallowed (and the main looper is kept alive); everything
     * else goes to the platform handler so real bugs still crash loudly.
     */
    private void installAdCrashGuard() {
        final Thread.UncaughtExceptionHandler previous = Thread.getDefaultUncaughtExceptionHandler();
        Thread.setDefaultUncaughtExceptionHandler((thread, error) -> {
            if (isAdSdkFailure(error)) {
                Log.e(TAG, "Ignored AdMob failure so the game keeps running", error);
                if (thread == Looper.getMainLooper().getThread()) {
                    // Swallow on the main thread but keep its message loop alive.
                    while (true) {
                        try {
                            Looper.loop();
                        } catch (Throwable next) {
                            if (!isAdSdkFailure(next)) throw next;
                            Log.e(TAG, "Ignored another AdMob failure", next);
                        }
                    }
                }
                return;
            }
            if (previous != null) previous.uncaughtException(thread, error);
        });
    }

    private boolean isAdSdkFailure(Throwable error) {
        for (Throwable t = error; t != null; t = t.getCause()) {
            String name = t.getClass().getName();
            if (name.startsWith("com.google.android.gms.ads.")
                || name.startsWith("com.google.android.libraries.ads.")
                || name.startsWith("com.google.android.ump.")
                || name.startsWith("com.urinightpro.game.AndroidAdsBridge")) return true;
            String msg = t.getMessage();
            if (msg != null && (msg.contains("Mobile Ads") || msg.contains("AdMob"))) return true;
        }
        return false;
    }

    /**
     * Pause/resume hooks via the Activity lifecycle (BridgeActivity's own onPause/onResume are final,
     * so they cannot be overridden).
     */
    private void setupLifecycle() {
        getLifecycle().addObserver(new DefaultLifecycleObserver() {
            @Override
            public void onResume(LifecycleOwner owner) {
                hideSystemBars();
                WebView webView = getBridge() != null ? getBridge().getWebView() : null;
                if (webView != null) webView.resumeTimers();
            }

            @Override
            public void onDestroy(LifecycleOwner owner) {
                if (adsBridge != null) adsBridge.destroy();
            }

            @Override
            public void onPause(LifecycleOwner owner) {
                // Pause gameplay and audio loops whenever the app leaves the foreground.
                WebView webView = getBridge() != null ? getBridge().getWebView() : null;
                if (webView != null) {
                    webView.evaluateJavascript(
                        "(window.UP && UP.game && UP.game.openPause) ? (UP.game.openPause(), 'ok') : 'ok'",
                        null);
                }
            }
        });
    }

    /** Full-screen immersive mode: hide status + navigation bars, draw into the notch area. */
    private void setupWindow() {
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        getWindow().setStatusBarColor(Color.TRANSPARENT);
        getWindow().setNavigationBarColor(Color.TRANSPARENT);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            WindowManager.LayoutParams lp = getWindow().getAttributes();
            lp.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(lp);
        }
        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
        hideSystemBars();
    }

    @SuppressWarnings("deprecation")
    private void hideSystemBars() {
        View decor = getWindow().getDecorView();
        WindowInsetsControllerCompat controller = WindowCompat.getInsetsController(getWindow(), decor);
        controller.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
        controller.hide(WindowInsetsCompat.Type.systemBars());
        // Legacy flags keep the bars hidden on older WebView / Android 8 devices too.
        decor.setSystemUiVisibility(
            View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_FULLSCREEN
                | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
    }

    /** Tune the WebView for smooth 60 fps Canvas 2D and low-latency Web Audio. */
    @SuppressLint("SetJavaScriptEnabled")
    private void setupWebView() {
        WebView webView = getBridge() != null ? getBridge().getWebView() : null;
        if (webView == null) return;

        webView.setBackgroundColor(Color.parseColor("#081A2E"));
        webView.setLayerType(View.LAYER_TYPE_HARDWARE, null);
        webView.setOverScrollMode(View.OVER_SCROLL_NEVER);
        webView.setVerticalScrollBarEnabled(false);
        webView.setHorizontalScrollBarEnabled(false);

        WebSettings s = webView.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        // Let the game start its AudioContext from the first tap and keep stream loops running.
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(true);
        s.setAllowContentAccess(true);
        s.setLoadsImagesAutomatically(true);
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);
        s.setDisplayZoomControls(false);
        s.setUseWideViewPort(true);
        s.setLoadWithOverviewMode(true);
        s.setCacheMode(WebSettings.LOAD_DEFAULT);
        s.setTextZoom(100);
        s.setSafeBrowsingEnabled(false);

        // Native AdMob bridge used by www/js/game.js as window.AndroidAds.
        adsBridge = new AndroidAdsBridge(this, webView);
        webView.addJavascriptInterface(adsBridge, "AndroidAds");
    }

    /**
     * Hardware Back button: closes overlays / pauses the game first, exits from the title screen.
     * Uses the predictive-back dispatcher so it works on Android 13 through 16+.
     */
    private void setupBackHandling() {
        backCallback = new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                WebView webView = getBridge() != null ? getBridge().getWebView() : null;
                if (webView == null) {
                    exitApp();
                    return;
                }
                webView.evaluateJavascript(
                    "(window.UP && UP.game && UP.game.handleBack) ? UP.game.handleBack() : 'exit'",
                    value -> {
                        if (value != null && value.contains("exit")) {
                            exitApp();
                        }
                    });
            }
        };
        getOnBackPressedDispatcher().addCallback(this, backCallback);
    }

    private void exitApp() {
        if (backCallback != null) backCallback.setEnabled(false);
        getOnBackPressedDispatcher().onBackPressed();
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) hideSystemBars();
    }
}
