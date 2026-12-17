# Add project specific ProGuard rules here.
# You can control the set of applied configuration files using the
# proguardFiles setting in build.gradle.
#
# For more details, see
#   http://developer.android.com/guide/developing/tools/proguard.html

# If your project uses WebView with JS, uncomment the following
# and specify the fully qualified class name to the JavaScript interface
# class:
#-keepclassmembers class fqcn.of.javascript.interface.for.webview {
#   public *;
#}

# Uncomment this to preserve the line number information for
# debugging stack traces.
#-keepattributes SourceFile,LineNumberTable

# If you keep the line number information, uncomment this to
# hide the original source file name.
#-renamesourcefileattribute SourceFile

# --- AdMob / Google Mobile Ads (Next-Gen) ---
-keep class com.google.android.libraries.ads.mobile.sdk.** { *; }
-keep class com.google.android.gms.ads.** { *; }
-keep class com.google.android.ump.** { *; }
# --- Capacitor AdMob plugin + its native UI engine ---
-keep class com.getcapacitor.community.admob.** { *; }
-keep class io.github.webview_native_ui.** { *; }

# --- Native AdMob bridge (JavascriptInterface must survive R8) ---
-keep class com.urinightpro.game.AndroidAdsBridge { *; }
-keepclassmembers class * { @android.webkit.JavascriptInterface <methods>; }
