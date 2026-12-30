package com.srujan.dizzi;
import android.app.Activity;
import android.content.ClipData;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import android.view.WindowInsetsController;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

public class MainActivity extends Activity {
  private static final int FILE_CHOOSER=1001, EXPORT_DOC=1002, REQ_MIC=2001, REQ_NOTIF=2002;
  private static final String HOST="appassets.androidplatform.net";
  private WebView webView;
  private boolean darkMode=false;
  private ValueCallback<Uri[]> fileCallback;
  private PermissionRequest pendingPermission;
  private String pendingExportName, pendingExportJson, pendingTarget="";

  @Override protected void onCreate(Bundle s){
    super.onCreate(s);
    pendingTarget=getIntent()!=null&&getIntent().getStringExtra("target")!=null?getIntent().getStringExtra("target"):"";
    webView=new WebView(this);
    webView.setLayoutParams(new ViewGroup.LayoutParams(-1,-1));
    setContentView(webView);
    WebSettings ws=webView.getSettings();
    ws.setJavaScriptEnabled(true); ws.setDomStorageEnabled(true); ws.setDatabaseEnabled(true);
    ws.setAllowFileAccess(false); ws.setAllowContentAccess(true);
    ws.setMediaPlaybackRequiresUserGesture(false);
    ws.setLoadWithOverviewMode(true); ws.setUseWideViewPort(true);
    ws.setCacheMode(WebSettings.LOAD_DEFAULT);
    ws.setBuiltInZoomControls(false); ws.setDisplayZoomControls(false);
    webView.setWebViewClient(new WebViewClient(){
      @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest r){ return intercept(r); }
      @Override public boolean onRenderProcessGone(WebView v,RenderProcessGoneDetail d){ try{v.destroy();}catch(Exception ignored){} recreate(); return true; }
    });
    webView.setWebChromeClient(new WebChromeClient(){
      @Override public boolean onShowFileChooser(WebView v,ValueCallback<Uri[]> cb,FileChooserParams params){
        if(fileCallback!=null) fileCallback.onReceiveValue(null);
        fileCallback=cb;
        Intent intent=params.createIntent();
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        try{ startActivityForResult(intent,FILE_CHOOSER); return true; }
        catch(Exception e){ fileCallback=null; return false; }
      }
      @Override public void onPermissionRequest(PermissionRequest request){
        // Mic only, only when capture asks. Request Android permission first.
        for(String res:request.getResources()){
          if(PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(res)){
            if(checkSelfPermission(android.Manifest.permission.RECORD_AUDIO)==PackageManager.PERMISSION_GRANTED){
              request.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
            } else {
              pendingPermission=request;
              requestPermissions(new String[]{android.Manifest.permission.RECORD_AUDIO},REQ_MIC);
            }
            return;
          }
        }
        request.deny();
      }
    });
    webView.addJavascriptInterface(new Object(){
      @JavascriptInterface public void setDarkMode(final boolean dark){ runOnUiThread(()->{darkMode=dark; applyBars();}); }
      @JavascriptInterface public void vibrate(final String csv){
        try{
          Vibrator v=(Vibrator)getSystemService(VIBRATOR_SERVICE);
          if(v==null||!v.hasVibrator()) return;
          String[] parts=csv.split(","); long[] pat=new long[parts.length];
          for(int i=0;i<parts.length;i++) pat[i]=Long.parseLong(parts[i].trim());
          if(pat.length==1) v.vibrate(VibrationEffect.createOneShot(Math.min(40,Math.max(8,pat[0])),130));
          else {
            long[] t=new long[pat.length+1]; int[] a=new int[pat.length+1];
            for(int i=0;i<pat.length;i++){ boolean on=i%2==0; t[i+1]=on?Math.min(45,Math.max(10,pat[i])):Math.max(25,pat[i]); a[i+1]=on?140:0; }
            v.vibrate(VibrationEffect.createWaveform(t,a,-1));
          }
        }catch(Exception ignored){}
      }
      @JavascriptInterface public void requestNotificationPermission(){
        runOnUiThread(()->{ if(Build.VERSION.SDK_INT>=33) requestPermissions(new String[]{android.Manifest.permission.POST_NOTIFICATIONS},REQ_NOTIF); });
      }
      @JavascriptInterface public void syncNotifications(boolean enabled,boolean random,String time,String quote,String author){
        NotifyScheduler.sync(MainActivity.this,enabled,random,time,quote,author);
        QuoteWidget.updateAll(MainActivity.this);
      }
      @JavascriptInterface public void exportJson(final String name,final String json){
        runOnUiThread(()->{
          pendingExportName=name; pendingExportJson=json;
          Intent i=new Intent(Intent.ACTION_CREATE_DOCUMENT);
          i.addCategory(Intent.CATEGORY_OPENABLE); i.setType("application/json"); i.putExtra(Intent.EXTRA_TITLE,name);
          try{ startActivityForResult(i,EXPORT_DOC); }
          catch(Exception e){
            Intent share=new Intent(Intent.ACTION_SEND); share.setType("application/json");
            share.putExtra(Intent.EXTRA_TEXT,json); share.putExtra(Intent.EXTRA_SUBJECT,name);
            startActivity(Intent.createChooser(share,"Export Dizzi vault"));
          }
        });
      }
    },"DizziAndroid");
    applyBars();
    NotifyScheduler.reschedule(this);
    QuoteWidget.updateAll(this);
    webView.loadUrl(urlForTarget(pendingTarget));
  }
  private String urlForTarget(String target){
    String base="https://"+HOST+"/assets/www/index.html";
    if(target==null) return base;
    switch(target){
      case "voice": return base+"?capture=voice&type=idea";
      case "capture": return base+"?capture=thought&type=thought";
      case "journal": return base+"?capture=journal&type=journal";
      case "reflect": return base+"?tab=reflect";
      case "quote": return base+"?tab=home";
      default: return base;
    }
  }
  @Override protected void onNewIntent(Intent intent){
    super.onNewIntent(intent); setIntent(intent);
    String target=intent.getStringExtra("target");
    if(webView!=null&&target!=null&&!target.isEmpty()) webView.loadUrl(urlForTarget(target));
  }
  private WebResourceResponse intercept(WebResourceRequest request){
    Uri uri=request.getUrl();
    if(!HOST.equals(uri.getHost())) return null;
    String path=uri.getPath();
    if(path==null||path.equals("/")||path.isEmpty()) path="/assets/www/index.html";
    String asset=path.startsWith("/assets/www/")?path.substring("/assets/".length()):"www"+path;
    try{
      InputStream stream=getAssets().open(asset);
      Map<String,String> h=new HashMap<>(); h.put("Cache-Control","no-store");
      return new WebResourceResponse(mime(asset),"UTF-8",200,"OK",h,stream);
    }catch(Exception e){
      if(asset.endsWith(".js")||asset.endsWith(".css")) return new WebResourceResponse("text/plain","UTF-8",404,"Not Found",null,null);
      try{ return new WebResourceResponse("text/html","UTF-8",200,"OK",null,getAssets().open("www/index.html")); }
      catch(Exception e2){ return new WebResourceResponse("text/plain","UTF-8",404,"Not Found",null,null); }
    }
  }
  private String mime(String p){
    String l=p.toLowerCase(Locale.ROOT);
    if(l.endsWith(".html"))return"text/html"; if(l.endsWith(".css"))return"text/css";
    if(l.endsWith(".js"))return"application/javascript"; if(l.endsWith(".json"))return"application/json";
    if(l.endsWith(".png"))return"image/png"; if(l.endsWith(".jpg")||l.endsWith(".jpeg"))return"image/jpeg";
    if(l.endsWith(".svg"))return"image/svg+xml"; if(l.endsWith(".woff2"))return"font/woff2";
    return"application/octet-stream";
  }
  private void applyBars(){
    Window w=getWindow();
    int color=darkMode?Color.parseColor("#171717"):Color.parseColor("#F7F6F2");
    w.setStatusBarColor(color); w.setNavigationBarColor(color);
    w.getDecorView().setBackgroundColor(color);
    if(webView!=null) webView.setBackgroundColor(color);
    if(Build.VERSION.SDK_INT>=Build.VERSION_CODES.R){
      WindowInsetsController c=w.getInsetsController();
      if(c!=null){ int mask=WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS|WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
        c.setSystemBarsAppearance(darkMode?0:mask,mask); }
    } else {
      int flags=w.getDecorView().getSystemUiVisibility();
      int light=View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR|View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
      w.getDecorView().setSystemUiVisibility(darkMode?(flags&~light):(flags|light));
    }
  }
  @Override public void onRequestPermissionsResult(int code,String[] perms,int[] results){
    super.onRequestPermissionsResult(code,perms,results);
    if(code==REQ_MIC&&pendingPermission!=null){
      if(results.length>0&&results[0]==PackageManager.PERMISSION_GRANTED)
        pendingPermission.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
      else pendingPermission.deny();
      pendingPermission=null;
    }
  }
  @Override protected void onActivityResult(int code,int result,Intent data){
    super.onActivityResult(code,result,data);
    if(code==FILE_CHOOSER&&fileCallback!=null){
      Uri[] results=null;
      if(result==RESULT_OK&&data!=null){
        List<Uri> uris=new ArrayList<>(); ClipData clip=data.getClipData();
        if(clip!=null){ for(int i=0;i<clip.getItemCount();i++){ Uri u=clip.getItemAt(i).getUri(); if(u!=null)uris.add(u);} }
        else if(data.getData()!=null) uris.add(data.getData());
        if(!uris.isEmpty()) results=uris.toArray(new Uri[0]);
      }
      fileCallback.onReceiveValue(results); fileCallback=null;
    }
    if(code==EXPORT_DOC&&result==RESULT_OK&&data!=null&&data.getData()!=null&&pendingExportJson!=null){
      try(OutputStream out=getContentResolver().openOutputStream(data.getData())){
        if(out!=null) out.write(pendingExportJson.getBytes(StandardCharsets.UTF_8));
      }catch(Exception ignored){}
      pendingExportJson=null;
    }
  }
  @Override protected void onResume(){ super.onResume(); applyBars(); QuoteWidget.updateAll(this); }
  @Override public void onBackPressed(){
    if(webView!=null){
      webView.evaluateJavascript("window.__dizziBack ? window.__dizziBack() : false",value->{
        if(!"true".equals(value)) finish();
      });
    } else super.onBackPressed();
  }
}
