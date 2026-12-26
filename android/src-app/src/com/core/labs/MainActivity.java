package com.core.labs;

import android.app.Activity;
import android.content.*;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.util.Base64;
import android.view.View;
import android.webkit.*;
import android.widget.Toast;
import java.io.*;
import java.util.*;

/** One full-screen web view whose every file comes out of this app's own package: there is no internet permission. */
public class MainActivity extends Activity {
  static final String HOST = "appassets.androidplatform.net", HOME = "https://" + HOST + "/app/index.html";
  WebView web; ValueCallback<Uri[]> pick;

  static String mime(String p) {
    String e = p.substring(p.lastIndexOf('.') + 1);
    if (e.equals("js") || e.equals("mjs")) return "text/javascript";
    if (e.equals("html")) return "text/html";
    if (e.equals("css")) return "text/css";
    if (e.equals("json")) return "application/json";
    if (e.equals("png")) return "image/png";
    if (e.equals("webp")) return "image/webp";
    if (e.equals("svg")) return "image/svg+xml";
    if (e.equals("woff2")) return "font/woff2";
    if (e.equals("txt")) return "text/plain";
    return "application/octet-stream";
  }

  WebResourceResponse serve(Uri u) {
    if (!HOST.equals(u.getHost())) return null;
    String p = u.getPath() == null ? "" : u.getPath().replaceFirst("^/", "");
    Map<String, String> h = new HashMap<String, String>();
    h.put("Cache-Control", "no-cache");
    try {
      if (p.contains("..")) throw new IOException(p);
      String m = mime(p); boolean text = m.startsWith("text/") || m.endsWith("json") || m.endsWith("xml");
      return new WebResourceResponse(m, text ? "utf-8" : null, 200, "OK", h, getAssets().open(p));
    } catch (IOException e) {
      return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", h, new ByteArrayInputStream(new byte[0]));
    }
  }

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    build();
    if (b == null || web.restoreState(b) == null) web.loadUrl(HOME);
  }

  void build() {
    web = new WebView(this);
    web.setBackgroundColor(Color.BLACK);
    web.setOverScrollMode(View.OVER_SCROLL_NEVER);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setDatabaseEnabled(true);
    s.setAllowFileAccess(false); s.setAllowContentAccess(true); s.setSupportZoom(false);
    s.setTextZoom(100); s.setMediaPlaybackRequiresUserGesture(true);
    web.addJavascriptInterface(new Bridge(), "CoreApp");
    web.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) { return serve(r.getUrl()); }
      public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return out(r.getUrl()); }
      @Override public boolean shouldOverrideUrlLoading(WebView v, String u) { return out(Uri.parse(u)); }
      boolean out(Uri u) {
        if (HOST.equals(u.getHost())) return false;
        try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (ActivityNotFoundException e) { }
        return true;
      }
      /* the drawing process can be stopped when memory runs short: start a clean one instead of closing the app */
      public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
        if (v.getParent() != null) ((android.view.ViewGroup) v.getParent()).removeView(v);
        v.destroy(); build(); web.loadUrl(HOME);
        Toast.makeText(MainActivity.this, "메모리가 모자라서 화면을 다시 열었어요", Toast.LENGTH_LONG).show();
        return true;
      }
    });
    web.setWebChromeClient(new WebChromeClient() {
      @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
        if (pick != null) pick.onReceiveValue(null);
        pick = cb;
        Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
        try { startActivityForResult(i, 1); } catch (ActivityNotFoundException e) { pick = null; return false; }
        return true;
      }
    });
    setContentView(web);
  }

  @Override protected void onActivityResult(int q, int r, Intent d) {
    if (q != 1 || pick == null) return;
    pick.onReceiveValue(r == RESULT_OK && d != null && d.getData() != null ? new Uri[] { d.getData() } : null);
    pick = null;
  }

  @Override public void onBackPressed() {
    web.evaluateJavascript("window.CoreBack ? CoreBack() : false", new ValueCallback<String>() {
      @Override public void onReceiveValue(String v) { if (!"true".equals(v)) moveTaskToBack(true); }
    });
  }

  @Override protected void onSaveInstanceState(Bundle b) { super.onSaveInstanceState(b); web.saveState(b); }
  @Override protected void onPause() { super.onPause(); web.onPause(); }
  @Override protected void onResume() { super.onResume(); web.onResume(); }

  class Bridge {
    /** Saves into Downloads/Core Labs; answers "" or the reason it failed. */
    @JavascriptInterface public String save(String name, String type, String data) {
      try {
        ContentValues v = new ContentValues();
        v.put("_display_name", name.replaceAll("[\\\\/:*?\"<>|]", "_")); v.put("mime_type", type); v.put("relative_path", "Download/Core Labs");
        Uri u = getContentResolver().insert(Uri.parse("content://media/external/downloads"), v);
        if (u == null) return "저장 공간을 열지 못했어요";
        OutputStream o = getContentResolver().openOutputStream(u);
        try { o.write(Base64.decode(data, Base64.DEFAULT)); } finally { o.close(); }
        return "";
      } catch (Exception e) { return String.valueOf(e.getMessage()); }
    }
    @JavascriptInterface public void copy(final String t) {
      runOnUiThread(new Runnable() { @Override public void run() { ((ClipboardManager) getSystemService(CLIPBOARD_SERVICE)).setPrimaryClip(ClipData.newPlainText("Core Labs", t)); } });
    }
    @JavascriptInterface public void bars(final int color, final boolean light) {
      runOnUiThread(new Runnable() { @Override public void run() {
        getWindow().setStatusBarColor(color); getWindow().setNavigationBarColor(color);
        getWindow().getDecorView().setSystemUiVisibility(light ? 0x2000 | 0x10 : 0);
      } });
    }
  }
}
