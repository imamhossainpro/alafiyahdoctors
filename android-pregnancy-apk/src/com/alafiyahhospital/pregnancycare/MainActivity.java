package com.alafiyahhospital.pregnancycare;

import android.Manifest;
import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.Window;
import android.webkit.GeolocationPermissions;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.TextView;

public class MainActivity extends Activity {
    private static final String APP_URL = "https://doctors.alafiyahhospital.com/pregnancy-care";
    private WebView webView;
    private LinearLayout splashView;
    private boolean triedOfflineCacheFallback = false;
    private String pendingGeoOrigin = null;
    private GeolocationPermissions.Callback pendingGeoCallback = null;
    private static final int REQ_LOCATION_PERM = 102;

    private boolean isNetworkAvailable() {
        try {
            ConnectivityManager cm = (ConnectivityManager) getSystemService(Context.CONNECTIVITY_SERVICE);
            if (cm == null) return false;
            Network active = cm.getActiveNetwork();
            if (active == null) return false;
            NetworkCapabilities caps = cm.getNetworkCapabilities(active);
            return caps != null && (
                    caps.hasTransport(NetworkCapabilities.TRANSPORT_WIFI) ||
                    caps.hasTransport(NetworkCapabilities.TRANSPORT_CELLULAR) ||
                    caps.hasTransport(NetworkCapabilities.TRANSPORT_ETHERNET)
            );
        } catch (Exception e) {
            return true;
        }
    }

    private class PregnancyAppBridge {
        @JavascriptInterface
        public boolean isNativeApp() {
            return true;
        }

        @JavascriptInterface
        public void syncMedicineAlarms(String alarmsJson, boolean enabled) {
            SharedPreferences prefs = getSharedPreferences(ReminderReceiver.PREFS_NAME, Context.MODE_PRIVATE);
            prefs.edit()
                    .putString(ReminderReceiver.KEY_ALARMS_JSON, alarmsJson != null ? alarmsJson : "[]")
                    .putBoolean(ReminderReceiver.KEY_ENABLED, enabled)
                    .apply();
            ReminderReceiver.rescheduleAllFromPrefs(MainActivity.this);
        }
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        Window window = getWindow();
        window.setStatusBarColor(Color.parseColor("#0F2942"));

        // Ensure notification channel & request Android 13+ notification permission
        ReminderReceiver.ensureChannel(this);
        if (Build.VERSION.SDK_INT >= 33) {
            if (checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
                requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 101);
            }
        }
        ReminderReceiver.rescheduleAllFromPrefs(this);

        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(Color.parseColor("#F5F7F9"));

        webView = new WebView(this);
        webView.setLayoutParams(new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
        ));

        // Branded Native Splash Screen
        splashView = new LinearLayout(this);
        splashView.setOrientation(LinearLayout.VERTICAL);
        splashView.setGravity(Gravity.CENTER);
        splashView.setBackgroundColor(Color.parseColor("#F5F7F9"));
        splashView.setLayoutParams(new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
        ));

        ImageView logo = new ImageView(this);
        logo.setImageResource(R.mipmap.ic_launcher);
        LinearLayout.LayoutParams logoParams = new LinearLayout.LayoutParams(220, 220);
        logoParams.bottomMargin = 28;
        logo.setLayoutParams(logoParams);

        TextView title = new TextView(this);
        title.setText("প্রেগন্যান্সি কেয়ার");
        title.setTextColor(Color.parseColor("#0F2942"));
        title.setTextSize(22);
        title.setGravity(Gravity.CENTER);

        ProgressBar progressBar = new ProgressBar(this);
        LinearLayout.LayoutParams pbParams = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.WRAP_CONTENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
        );
        pbParams.topMargin = 28;
        progressBar.setLayoutParams(pbParams);

        splashView.addView(logo);
        splashView.addView(title);
        splashView.addView(progressBar);

        root.addView(webView);
        root.addView(splashView);
        setContentView(root);

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setGeolocationEnabled(true);
        settings.setLoadWithOverviewMode(true);
        settings.setUseWideViewPort(true);
        settings.setCacheMode(isNetworkAvailable() ? WebSettings.LOAD_DEFAULT : WebSettings.LOAD_CACHE_ELSE_NETWORK);
        settings.setUserAgentString(settings.getUserAgentString() + " AlAfiyahPregnancyApp/1.4");

        webView.addJavascriptInterface(new PregnancyAppBridge(), "PregnancyAppNative");

        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onGeolocationPermissionsShowPrompt(String origin, GeolocationPermissions.Callback callback) {
                boolean hasFine = checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED;
                boolean hasCoarse = checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED;
                if (hasFine || hasCoarse) {
                    callback.invoke(origin, true, false);
                } else {
                    pendingGeoOrigin = origin;
                    pendingGeoCallback = callback;
                    requestPermissions(new String[]{
                            Manifest.permission.ACCESS_FINE_LOCATION,
                            Manifest.permission.ACCESS_COARSE_LOCATION
                    }, REQ_LOCATION_PERM);
                }
            }
        });

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public void onPageStarted(WebView view, String url, Bitmap favicon) {
                // keep splash visible only on initial load
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                if (splashView != null) {
                    splashView.setVisibility(View.GONE);
                }
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                String url = uri.toString();
                String scheme = uri.getScheme() != null ? uri.getScheme().toLowerCase() : "";

                if (scheme.equals("tel") || scheme.equals("mailto") || scheme.equals("whatsapp") || scheme.equals("geo")) {
                    try {
                        startActivity(new Intent(Intent.ACTION_VIEW, uri));
                    } catch (Exception ignored) {}
                    return true;
                }

                if (url.contains("wa.me") || url.contains("maps.google.com") || url.contains("goo.gl/maps") || url.contains("facebook.com")) {
                    try {
                        startActivity(new Intent(Intent.ACTION_VIEW, uri));
                    } catch (Exception ignored) {}
                    return true;
                }

                return false;
            }

            @Override
            public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                if (request.isForMainFrame()) {
                    // First try serving the cached app offline before showing the offline error card
                    if (!triedOfflineCacheFallback) {
                        triedOfflineCacheFallback = true;
                        view.getSettings().setCacheMode(WebSettings.LOAD_CACHE_ONLY);
                        view.loadUrl(APP_URL);
                        return;
                    }
                    if (splashView != null) {
                        splashView.setVisibility(View.GONE);
                    }
                    String offlineHtml = "<!DOCTYPE html><html lang='bn'><head><meta charset='utf-8'/><meta name='viewport' content='width=device-width,initial-scale=1'/>"
                            + "<style>body{font-family:sans-serif;background:#F5F7F9;color:#0F2942;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;padding:20px;text-align:center;}"
                            + ".box{background:#fff;border-radius:20px;padding:28px 22px;box-shadow:0 12px 30px rgba(15,41,66,0.12);max-width:340px;}"
                            + "h2{margin:0 0 8px;font-size:20px;}p{color:#475569;font-size:14px;line-height:1.6;}"
                            + "a{display:inline-block;margin-top:16px;padding:12px 24px;background:#0D7C73;color:#fff;text-decoration:none;border-radius:12px;font-weight:700;}</style></head>"
                            + "<body><div class='box'><h2>প্রথমবার চালুর জন্য ইন্টারনেট প্রয়োজন</h2><p>প্রথমবার একবার ইন্টারনেট দিয়ে ওপেন করলে পরবর্তীতে অফলাইনেও অ্যাপ ব্যবহার করতে পারবেন।</p>"
                            + "<a href='" + APP_URL + "'>আবার চেষ্টা করুন</a></div></body></html>";
                    view.loadDataWithBaseURL(null, offlineHtml, "text/html", "UTF-8", null);
                }
            }
        });

        webView.loadUrl(APP_URL);
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode == REQ_LOCATION_PERM && pendingGeoCallback != null) {
            boolean granted = false;
            if (grantResults != null) {
                for (int r : grantResults) {
                    if (r == PackageManager.PERMISSION_GRANTED) {
                        granted = true;
                        break;
                    }
                }
            }
            pendingGeoCallback.invoke(pendingGeoOrigin, granted, false);
            pendingGeoCallback = null;
            pendingGeoOrigin = null;
        }
    }

    @Override
    public void onBackPressed() {
        if (webView != null && webView.canGoBack()) {
            webView.goBack();
        } else {
            super.onBackPressed();
        }
    }
}
