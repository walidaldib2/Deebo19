const fs = require("fs");
const path = require("path");

const root = __dirname;
const config = JSON.parse(fs.readFileSync(path.join(root, "capacitor.config.json"), "utf8"));
const packageName = config.appId;
if (!packageName || !/^[A-Za-z0-9_.]+$/.test(packageName)) {
  throw new Error("Invalid appId in capacitor.config.json");
}
const packagePath = packageName.split(".").join(path.sep);
const javaDir = path.join(root, "android", "app", "src", "main", "java", packagePath);
const manifestPath = path.join(root, "android", "app", "src", "main", "AndroidManifest.xml");
if (!fs.existsSync(manifestPath)) throw new Error("AndroidManifest.xml not found. Run cap add and cap sync first.");
fs.mkdirSync(javaDir, { recursive: true });

const plugin = `package ${packageName};

import android.content.Context;
import android.content.SharedPreferences;
import android.net.Uri;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;

@CapacitorPlugin(name = "ShareIntent")
public class ShareIntentPlugin extends Plugin {
    @PluginMethod
    public void getInitialShare(PluginCall call) {
        SharedPreferences prefs = getContext().getSharedPreferences("deboo16_share", Context.MODE_PRIVATE);
        String text = prefs.getString("pending_text", "");
        prefs.edit().remove("pending_text").apply();
        JSObject result = new JSObject();
        result.put("text", text);
        call.resolve(result);
    }

    private boolean isGoogleMapsHost(String host) {
        if (host == null) return false;
        String value = host.toLowerCase(java.util.Locale.US);
        return value.equals("maps.app.goo.gl")
            || value.equals("goo.gl")
            || value.equals("google.com")
            || value.endsWith(".google.com")
            || value.equals("google.com.eg")
            || value.endsWith(".google.com.eg");
    }

    @PluginMethod
    public void resolveSharedLocation(PluginCall call) {
        String raw = call.getString("url", "");
        if (raw == null || raw.trim().isEmpty()) {
            call.reject("رابط خرائط جوجل غير موجود.");
            return;
        }
        HttpURLConnection connection = null;
        try {
            Uri requested = Uri.parse(raw.trim());
            if (!"https".equalsIgnoreCase(requested.getScheme()) || !isGoogleMapsHost(requested.getHost())) {
                call.reject("يُسمح بفك روابط خرائط جوجل الآمنة فقط.");
                return;
            }
            URL target = new URL(raw.trim());
            connection = (HttpURLConnection) target.openConnection();
            connection.setInstanceFollowRedirects(true);
            connection.setRequestMethod("GET");
            connection.setConnectTimeout(12000);
            connection.setReadTimeout(12000);
            connection.setRequestProperty("User-Agent", "Mozilla/5.0 (Linux; Android 10) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36");
            connection.setRequestProperty("Accept", "text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8");
            connection.setRequestProperty("Accept-Language", "ar,en;q=0.8");
            int status = connection.getResponseCode();
            String finalUrl = connection.getURL().toString();
            Uri finalUri = Uri.parse(finalUrl);
            if (!"https".equalsIgnoreCase(finalUri.getScheme()) || !isGoogleMapsHost(finalUri.getHost())) {
                call.reject("انتهى تحويل الرابط إلى عنوان غير تابع لخرائط جوجل؛ تم إيقافه لأسباب أمنية.");
                return;
            }

            StringBuilder body = new StringBuilder();
            InputStream stream = status >= 400 ? connection.getErrorStream() : connection.getInputStream();
            if (stream != null) {
                try (InputStream input = stream; ByteArrayOutputStream output = new ByteArrayOutputStream()) {
                    byte[] buffer = new byte[8192];
                    int count, total = 0;
                    while ((count = input.read(buffer)) != -1 && total < 1048576) {
                        int allowed = Math.min(count, 1048576 - total);
                        output.write(buffer, 0, allowed);
                        total += allowed;
                        if (allowed < count) break;
                    }
                    body.append(new String(output.toByteArray(), StandardCharsets.UTF_8));
                }
            }
            JSObject result = new JSObject();
            result.put("url", finalUrl);
            result.put("content", body.toString());
            result.put("status", status);
            call.resolve(result);
        } catch (Exception error) {
            call.reject("تعذر فتح رابط خرائط جوجل واستخراج موقعه: " + error.getMessage(), error);
        } finally {
            if (connection != null) connection.disconnect();
        }
    }
}
`;
fs.writeFileSync(path.join(javaDir, "ShareIntentPlugin.java"), plugin);


const exportPlugin = `package ${packageName};

import android.Manifest;
import android.content.ContentValues;
import android.content.Context;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.os.Handler;
import android.os.Looper;
import android.provider.MediaStore;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintManager;\nimport android.print.PrintDocumentInfo;\nimport android.os.CancellationSignal;\nimport android.os.ParcelFileDescriptor;\nimport android.graphics.pdf.PdfRenderer;
import android.graphics.pdf.PdfDocument;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.util.Base64;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.view.View;
import android.view.ViewGroup;
import android.widget.FrameLayout;
import android.print.PrintJob;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.OutputStream;
import java.io.File;
import java.io.FileOutputStream;
import org.json.JSONArray;
import org.json.JSONObject;
import org.json.JSONTokener;

@CapacitorPlugin(name = "FileExport", permissions = {
  @com.getcapacitor.annotation.Permission(alias = "legacyStorage", strings = { Manifest.permission.WRITE_EXTERNAL_STORAGE })
})
public class FileExportPlugin extends Plugin {
  private interface ReportResourceCallback { void onResult(String state); }
  // evaluateJavascript returns immediately for Promise objects. Start the async
  // resource wait in JavaScript, then poll a synchronous status value from Java.
  private void waitForReportResources(WebView view, Handler handler, long timeoutMs, ReportResourceCallback callback) {
    final long deadline = System.currentTimeMillis() + timeoutMs;
    // Wait for both ordinary <img> elements and CSS background images (including
    // pseudo-elements). Report templates are backgrounds, so document.images alone
    // can report ready while the actual reference artwork is still missing.
    final String startScript = "(function(){window.__DEEB_REPORT_READY='pending';var urls=[];Array.prototype.forEach.call(document.images,function(i){var u=i.currentSrc||i.src;if(u)urls.push(u);});function addBg(el,p){try{var v=getComputedStyle(el,p).backgroundImage;if(!v||v==='none')return;var parts=v.split('url(');for(var k=1;k<parts.length;k++){var u=parts[k].split(')')[0].trim();if(u.charCodeAt(0)===34||u.charCodeAt(0)===39)u=u.substring(1,u.length-1);if(u&&u.indexOf('data:')!==0)urls.push(u);}}catch(e){}}var all=document.querySelectorAll('*');Array.prototype.forEach.call(all,function(el){addBg(el,null);addBg(el,'::before');addBg(el,'::after');});urls=Array.from(new Set(urls));var waits=urls.map(function(url){return new Promise(function(resolve){var im=new Image(),done=false,t=setTimeout(function(){finish(false);},20000);function finish(ok){if(done)return;done=true;clearTimeout(t);resolve(ok);}im.onload=function(){finish(true);};im.onerror=function(){finish(false);};im.src=url;if(im.complete)finish(im.naturalWidth>0);});});var fonts=document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve();var mapWait=new Promise(function(resolve){if(!document.getElementById('deebReportMap')){resolve(true);return;}var began=Date.now();(function pollMap(){var root=document.documentElement;if(root.getAttribute('data-deeb-map-ready')===\\\"1\\\"&&root.getAttribute('data-deeb-map-tiles')===\\\"ready\\\"&&root.getAttribute('data-deeb-route-ready')===\\\"1\\\"){resolve(true);return;}if(Date.now()-began>25000){resolve(false);return;}setTimeout(pollMap,150);})();});Promise.all([fonts].concat(waits).concat([mapWait])).then(function(results){var failed=results.slice(1).filter(function(ok){return !ok;}).length;if(failed)return 'image-error:'+failed;return new Promise(function(resolve){requestAnimationFrame(function(){requestAnimationFrame(function(){resolve('ready');});});});}).then(function(state){window.__DEEB_REPORT_READY=state;}).catch(function(){window.__DEEB_REPORT_READY='resource-error';});return 'started';})()";
    view.evaluateJavascript(startScript, started -> {
      final Runnable[] poll = new Runnable[1];
      poll[0] = () -> view.evaluateJavascript("window.__DEEB_REPORT_READY||'pending'", value -> {
        String state = value == null ? "" : value;
        if (state.length() >= 2 && state.charAt(0) == 34 && state.charAt(state.length()-1) == 34) state = state.substring(1, state.length()-1);
        if ("pending".equals(state) && System.currentTimeMillis() < deadline) {
          handler.postDelayed(poll[0], 100);
        } else {
          callback.onResult("pending".equals(state) ? "timeout" : state);
        }
      });
      poll[0].run();
    });
  }
  @PluginMethod public void saveFile(PluginCall call) {
    if (Build.VERSION.SDK_INT < 29 &&
        getContext().checkSelfPermission(Manifest.permission.WRITE_EXTERNAL_STORAGE) != android.content.pm.PackageManager.PERMISSION_GRANTED) {
      requestPermissionForAlias("legacyStorage", call, "legacyStoragePermissionCallback");
      return;
    }
    saveFileInternal(call);
  }

  @com.getcapacitor.annotation.PermissionCallback
  private void legacyStoragePermissionCallback(PluginCall call) {
    if (Build.VERSION.SDK_INT < 29 &&
        getContext().checkSelfPermission(Manifest.permission.WRITE_EXTERNAL_STORAGE) != android.content.pm.PackageManager.PERMISSION_GRANTED) {
      call.reject("إذن التخزين مطلوب لحفظ الملف على إصدارات أندرويد القديمة.");
      return;
    }
    saveFileInternal(call);
  }

  private final java.util.Map<String,FileOutputStream> pendingExports = new java.util.concurrent.ConcurrentHashMap<>();
  private final java.util.Map<String,File> pendingExportFiles = new java.util.concurrent.ConcurrentHashMap<>();
  private final java.util.Map<String,Long> pendingExpectedBytes = new java.util.concurrent.ConcurrentHashMap<>();
  private final java.util.Map<String,Long> pendingWrittenBytes = new java.util.concurrent.ConcurrentHashMap<>();
  private final java.util.Map<String,Integer> pendingNextIndex = new java.util.concurrent.ConcurrentHashMap<>();
  @PluginMethod public void beginFileSave(PluginCall call) {
    long expected=call.getLong("totalBytes",-1L);
    if(expected < -1 || expected>150L*1024L*1024L){call.reject("حجم النسخة يتجاوز الحد الآمن 150 ميجابايت.");return;}
    File temp=null;
    try{temp=File.createTempFile("deeb-export-",".part",getContext().getCacheDir());String id=java.util.UUID.randomUUID().toString();pendingExports.put(id,new FileOutputStream(temp));pendingExportFiles.put(id,temp);pendingExpectedBytes.put(id,expected);pendingWrittenBytes.put(id,0L);pendingNextIndex.put(id,0);JSObject result=new JSObject();result.put("sessionId",id);call.resolve(result);}
    catch(Exception e){if(temp!=null)temp.delete();call.reject("تعذر تجهيز ملف النسخة: "+e.getMessage(),e);}
  }
  @PluginMethod public void appendFileSave(PluginCall call) {
    String id=call.getString("sessionId","");int index=call.getInt("index",-1);FileOutputStream out=pendingExports.get(id);
    if(out==null||index<0||index!=pendingNextIndex.getOrDefault(id,-1)){call.reject("ترتيب أجزاء الملف غير صالح.");return;}
    try{byte[] bytes=Base64.decode(call.getString("base64",""),Base64.DEFAULT);long written=pendingWrittenBytes.getOrDefault(id,0L)+bytes.length;long expected=pendingExpectedBytes.getOrDefault(id,-1L);if(written>150L*1024L*1024L||(expected>=0&&written>expected))throw new Exception("تجاوز حجم الملف المحدد.");out.write(bytes);out.flush();pendingWrittenBytes.put(id,written);pendingNextIndex.put(id,index+1);JSObject result=new JSObject();result.put("written",true);result.put("index",index);call.resolve(result);}
    catch(Exception e){call.reject("تعذر حفظ جزء من الملف: "+e.getMessage(),e);}
  }
  @PluginMethod public void finishFileSave(PluginCall call) {
    String id=call.getString("sessionId","");String name=call.getString("name","DEEB-export.json").replace("/","_").replace(String.valueOf((char)92),"_");String mime=call.getString("mimeType","application/json");
    FileOutputStream out=pendingExports.remove(id);File temp=pendingExportFiles.remove(id);Long expected=pendingExpectedBytes.remove(id),written=pendingWrittenBytes.remove(id);pendingNextIndex.remove(id);if(out==null||temp==null){call.reject("جلسة حفظ الملف غير موجودة.");return;}
    Uri insertedUri=null;File legacyFile=null;
    try{if(expected!=null&&expected>=0&&!expected.equals(written))throw new Exception("حجم الملف المحفوظ لا يطابق الحجم المتوقع.");if(written==null||written==0)throw new Exception("الملف فارغ.");out.close();
      if(Build.VERSION.SDK_INT>=29){ContentValues values=new ContentValues();values.put(MediaStore.Downloads.DISPLAY_NAME,name);values.put(MediaStore.Downloads.MIME_TYPE,mime);values.put(MediaStore.Downloads.RELATIVE_PATH,Environment.DIRECTORY_DOWNLOADS+"/DEEB");insertedUri=getContext().getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI,values);if(insertedUri==null)throw new Exception("تعذر إنشاء الملف داخل التنزيلات.");try(java.io.InputStream in=new java.io.FileInputStream(temp);OutputStream target=getContext().getContentResolver().openOutputStream(insertedUri)){if(target==null)throw new Exception("تعذر فتح ملف التنزيلات.");byte[] buf=new byte[65536];int n;while((n=in.read(buf))!=-1)target.write(buf,0,n);target.flush();}}
      else{File dir=new File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS),"DEEB");if(!dir.exists()&&!dir.mkdirs())throw new Exception("تعذر إنشاء مجلد التنزيلات/DEEB.");legacyFile=new File(dir,name);try(java.io.InputStream in=new java.io.FileInputStream(temp);OutputStream target=new FileOutputStream(legacyFile)){byte[] buf=new byte[65536];int n;while((n=in.read(buf))!=-1)target.write(buf,0,n);target.flush();}}
      JSObject result=new JSObject();result.put("saved",true);result.put("name",name);result.put("path","التنزيلات/DEEB");call.resolve(result);
    }catch(Exception e){if(insertedUri!=null)getContext().getContentResolver().delete(insertedUri,null,null);if(legacyFile!=null)legacyFile.delete();call.reject("تعذر إتمام حفظ النسخة: "+e.getMessage(),e);}finally{try{out.close();}catch(Exception ignored){}temp.delete();}
  }
  @PluginMethod public void cancelFileSave(PluginCall call) {
    String id=call.getString("sessionId","");FileOutputStream out=pendingExports.remove(id);File temp=pendingExportFiles.remove(id);pendingExpectedBytes.remove(id);pendingWrittenBytes.remove(id);pendingNextIndex.remove(id);try{if(out!=null)out.close();}catch(Exception ignored){}if(temp!=null)temp.delete();JSObject result=new JSObject();result.put("cancelled",true);call.resolve(result);
  }
  private void saveFileInternal(PluginCall call) {
    String name=call.getString("name","DEEB-export.txt");
    if(name==null||name.trim().isEmpty()) name="DEEB-export.txt";
    name=name.replace("/","_").replace(String.valueOf((char)92),"_");
    String mime=call.getString("mimeType","application/octet-stream");
    String data=call.getString("base64","");
    Uri insertedUri=null;
    File legacyFile=null;
    try {
      byte[] bytes=Base64.decode(data,Base64.DEFAULT);
      if (Build.VERSION.SDK_INT >= 29) {
        ContentValues values=new ContentValues();
        values.put(MediaStore.Downloads.DISPLAY_NAME,name);
        values.put(MediaStore.Downloads.MIME_TYPE,mime);
        values.put(MediaStore.Downloads.RELATIVE_PATH,Environment.DIRECTORY_DOWNLOADS+"/DEEB");
        insertedUri=getContext().getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI,values);
        if(insertedUri==null) throw new Exception("تعذر إنشاء الملف في التنزيلات");
        try(OutputStream out=getContext().getContentResolver().openOutputStream(insertedUri)){
          if(out==null) throw new Exception("تعذر فتح الملف للحفظ");
          out.write(bytes); out.flush();
        }
      } else {
        File downloads=Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS);
        File directory=new File(downloads,"DEEB");
        if(!directory.exists()&&!directory.mkdirs()) throw new Exception("تعذر إنشاء مجلد DEEB داخل التنزيلات");
        legacyFile=new File(directory,name);
        try(FileOutputStream out=new FileOutputStream(legacyFile)){out.write(bytes);out.flush();}
      }
      JSObject result=new JSObject(); result.put("saved",true); result.put("name",name);
      result.put("location",Build.VERSION.SDK_INT>=29?"Downloads/DEEB":legacyFile.getAbsolutePath());
      call.resolve(result);
    } catch(Exception e) {
      if(insertedUri!=null){try{getContext().getContentResolver().delete(insertedUri,null,null);}catch(Exception ignored){}}
      if(legacyFile!=null&&legacyFile.exists())legacyFile.delete();
      call.reject("تعذر حفظ الملف: "+e.getMessage(),e);
    }
  }
  @PluginMethod public void saveHtmlAsImages(PluginCall call) {
    final String html=call.getString("html","");
    final String requestedName=call.getString("name","DEEB-report");
    final String baseName=(requestedName==null||requestedName.trim().isEmpty()?"DEEB-report":requestedName.trim()).replace("/","_").replace(String.valueOf((char)92),"_");
    if(html.trim().isEmpty()){call.reject("لا توجد بيانات لتحويلها إلى صور");return;}
    getActivity().runOnUiThread(()->{
      final Handler handler=new Handler(Looper.getMainLooper());
      final float density=getContext().getResources().getDisplayMetrics().density;
      final boolean landscape=html.contains("data-print-orientation=\\"landscape\\"")||html.contains("class=\\"landscape-print\\"");
      final int cssPageWidth=landscape?1123:794,cssPageHeight=landscape?794:1123;
      final int webWidth=(int)Math.ceil(cssPageWidth*density);
      final FrameLayout root=(FrameLayout)getActivity().getWindow().getDecorView().findViewById(android.R.id.content);
      if(root==null){call.reject("تعذر تجهيز صفحة التقرير");return;}
      WebView.enableSlowWholeDocumentDraw();
      final WebView view=new WebView(getContext());
      final java.util.concurrent.atomic.AtomicBoolean finished=new java.util.concurrent.atomic.AtomicBoolean(false);
      // WebView may report the same completed page more than once. Only one callback may start the PDF/PNG pipeline.
      final java.util.concurrent.atomic.AtomicBoolean pdfCaptureStarted=new java.util.concurrent.atomic.AtomicBoolean(false);
      final java.util.ArrayList<Uri> createdUris=new java.util.ArrayList<>();
      final File tempPdf;
      try{tempPdf=File.createTempFile("deeb-report-",".pdf",getContext().getCacheDir());}
      catch(Exception e){view.destroy();call.reject("تعذر إنشاء ملف مؤقت لتحويل التقرير: "+e.getMessage());return;}
      final Runnable cleanup=()->handler.post(()->{
        try{if(view.getParent() instanceof ViewGroup)((ViewGroup)view.getParent()).removeView(view);}catch(Exception ignored){}
        try{view.stopLoading();view.destroy();}catch(Exception ignored){}
        try{if(tempPdf.exists())tempPdf.delete();}catch(Exception ignored){}
      });
      final Runnable removePartialImages=()->{
        for(Uri uri:createdUris){try{getContext().getContentResolver().delete(uri,null,null);}catch(Exception ignored){}}
        createdUris.clear();
      };
      final class ExportFailure{
        void reject(String message){
          if(finished.compareAndSet(false,true)){
            removePartialImages.run();
            cleanup.run();
            call.reject(message);
          }
        }
      }
      final ExportFailure fail=new ExportFailure();
      view.setBackgroundColor(Color.WHITE);
      view.setLayerType(View.LAYER_TYPE_SOFTWARE,null);
      view.setVerticalScrollBarEnabled(false);
      view.setHorizontalScrollBarEnabled(false);
      view.getSettings().setJavaScriptEnabled(true);
      view.getSettings().setDomStorageEnabled(true);
      view.getSettings().setUseWideViewPort(true);
      view.getSettings().setLoadWithOverviewMode(false);
      view.setInitialScale(100);
      root.addView(view,new FrameLayout.LayoutParams(webWidth,(int)Math.ceil(cssPageHeight*density)));
      view.setWebViewClient(new WebViewClient(){
        @Override public void onPageFinished(WebView v,String url){
          waitForReportResources(v, handler, 30000, state->{
            if(finished.get())return;
            if(state.startsWith("image-error:")){fail.reject("تعذر تحميل "+state.replaceAll("[^0-9]","")+" صورة مرفقة بالتقرير؛ لم يتم حفظ صور ناقصة.");return;}
            if(!"ready".equals(state)){fail.reject("لم تكتمل تهيئة الصور والخطوط قبل تحويل التقرير ("+state+").");return;}
            writeWebViewToPdf(v);
          });
        }
        private void writeWebViewToPdf(WebView v){
          if(finished.get()||!pdfCaptureStarted.compareAndSet(false,true))return;
          try{
            final boolean pageLandscape=landscape;
            final PrintAttributes.MediaSize media=pageLandscape?PrintAttributes.MediaSize.ISO_A4.asLandscape():PrintAttributes.MediaSize.ISO_A4.asPortrait();
            final PrintAttributes attrs=new PrintAttributes.Builder()
              .setMediaSize(media)
              .setResolution(new PrintAttributes.Resolution("deeb","DEEB",300,300))
              .setColorMode(PrintAttributes.COLOR_MODE_COLOR)
              .setMinMargins(PrintAttributes.Margins.NO_MARGINS)
              .build();
            final PrintDocumentAdapter adapter=v.createPrintDocumentAdapter(baseName);
            final CancellationSignal cancellation=new CancellationSignal();
            final java.util.concurrent.atomic.AtomicBoolean adapterFinished=new java.util.concurrent.atomic.AtomicBoolean(false);
            final Runnable finishAdapter=()->{if(adapterFinished.compareAndSet(false,true)){if(Looper.myLooper()==Looper.getMainLooper())adapter.onFinish();else handler.post(()->adapter.onFinish());}};
            adapter.onStart();
            adapter.onLayout(null,attrs,cancellation,new PrintDocumentAdapter.LayoutResultCallback(){
              @Override public void onLayoutFinished(PrintDocumentInfo info,boolean changed){
                try{
                  ParcelFileDescriptor descriptor=ParcelFileDescriptor.open(tempPdf,ParcelFileDescriptor.MODE_READ_WRITE|ParcelFileDescriptor.MODE_TRUNCATE);
                  adapter.onWrite(new android.print.PageRange[]{android.print.PageRange.ALL_PAGES},descriptor,cancellation,new PrintDocumentAdapter.WriteResultCallback(){
                    @Override public void onWriteFinished(android.print.PageRange[] pages){
                      try{descriptor.close();}catch(Exception ignored){}
                      finishAdapter.run();
                      if(!tempPdf.exists()||tempPdf.length()<500){fail.reject("ملف PDF الوسيط فارغ؛ لم يتم إنشاء صور.");return;}
                      new Thread(()->renderPdfPages()).start();
                    }
                    @Override public void onWriteFailed(CharSequence error){try{descriptor.close();}catch(Exception ignored){}finishAdapter.run();fail.reject("تعذر تجهيز صفحات التقرير قبل تحويلها إلى صور: "+error);}
                    @Override public void onWriteCancelled(){try{descriptor.close();}catch(Exception ignored){}finishAdapter.run();fail.reject("تم إلغاء تحويل التقرير إلى صور.");}
                  });
                }catch(Exception error){finishAdapter.run();fail.reject("تعذر بدء تجهيز PDF للصور: "+error.getMessage());}
              }
              @Override public void onLayoutFailed(CharSequence error){finishAdapter.run();fail.reject("تعذر تحديد أبعاد صفحات الصور: "+error);}
              @Override public void onLayoutCancelled(){finishAdapter.run();fail.reject("تم إلغاء تخطيط صفحات الصور.");}
            },new android.os.Bundle());
          }catch(Exception error){fail.reject("تعذر تجهيز صفحات التقرير قبل تحويلها إلى صور: "+error.getMessage());}
        }
        private void renderPdfPages(){
          android.os.ParcelFileDescriptor input=null;
          android.graphics.pdf.PdfRenderer renderer=null;
          try{
            input=android.os.ParcelFileDescriptor.open(tempPdf,android.os.ParcelFileDescriptor.MODE_READ_ONLY);
            renderer=new android.graphics.pdf.PdfRenderer(input);
            int pageCount=renderer.getPageCount();
            if(pageCount<1||pageCount>100)throw new Exception("عدد صفحات PDF الناتج غير صالح ("+pageCount+").");
            final int width=landscape?2246:1588,height=landscape?1588:2246;
            int savedCount=0;
            // MediaStore does not guarantee automatic renaming when a previous export
            // already owns the same DISPLAY_NAME/RELATIVE_PATH on Android 10+.
            // Give every export a collision-resistant filename while keeping all pages grouped.
            final String exportId=System.currentTimeMillis()+"-"+java.util.UUID.randomUUID().toString().substring(0,8);
            for(int index=0;index<pageCount;index++){
              if(finished.get())return;
              android.graphics.pdf.PdfRenderer.Page page=renderer.openPage(index);
              Bitmap bitmap=null;
              try{
                bitmap=Bitmap.createBitmap(width,height,Bitmap.Config.ARGB_8888);
                bitmap.eraseColor(Color.WHITE);
                page.render(bitmap,new android.graphics.Rect(0,0,width,height),null,android.graphics.pdf.PdfRenderer.Page.RENDER_MODE_FOR_PRINT);
                int nonWhite=0;
                int stepX=Math.max(1,width/400),stepY=Math.max(1,height/400);
                for(int y=0;y<height&&nonWhite==0;y+=stepY)for(int x=0;x<width;x+=stepX){
                  int pixel=bitmap.getPixel(x,y);
                  if(Color.red(pixel)<248||Color.green(pixel)<248||Color.blue(pixel)<248){nonWhite++;break;}
                }
                // Skip genuinely blank trailing/intermediate pages instead of failing
                // the whole multi-page export. Saved images are numbered consecutively.
                if(nonWhite==0)continue;
                ContentValues values=new ContentValues();
                values.put(MediaStore.Images.Media.DISPLAY_NAME,baseName+"-"+exportId+"-"+String.format(java.util.Locale.US,"%02d",savedCount+1)+".png");
                values.put(MediaStore.Images.Media.MIME_TYPE,"image/png");
                if(Build.VERSION.SDK_INT>=29){
                  values.put(MediaStore.Images.Media.RELATIVE_PATH,Environment.DIRECTORY_PICTURES+"/DEEB");
                  values.put(MediaStore.Images.Media.IS_PENDING,1);
                }
                Uri uri=getContext().getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI,values);
                if(uri==null)throw new Exception("تعذر إنشاء صورة التقرير رقم "+(index+1)+".");
                createdUris.add(uri);
                try(OutputStream out=getContext().getContentResolver().openOutputStream(uri)){
                  if(out==null||!bitmap.compress(Bitmap.CompressFormat.PNG,100,out))throw new Exception("تعذر كتابة صورة التقرير رقم "+(index+1)+".");
                  out.flush();
                }catch(Exception writeError){
                  getContext().getContentResolver().delete(uri,null,null);createdUris.remove(uri);throw writeError;
                }
                if(Build.VERSION.SDK_INT>=29){
                  ContentValues ready=new ContentValues();ready.put(MediaStore.Images.Media.IS_PENDING,0);
                  getContext().getContentResolver().update(uri,ready,null,null);
                }
                savedCount++;
              }finally{if(bitmap!=null&&!bitmap.isRecycled())bitmap.recycle();page.close();}
            }
            if(savedCount<1)throw new Exception("لم يحتوِ التقرير على صفحات قابلة للحفظ كصور.");
            if(finished.compareAndSet(false,true)){
              cleanup.run();
              JSObject result=new JSObject();result.put("count",savedCount);result.put("saved",true);result.put("format","A4 PNG");result.put("source","Android PrintDocumentAdapter + PdfRenderer");
              call.resolve(result);
            }
          }catch(Exception e){fail.reject("تعذر تحويل صفحات التقرير إلى صور: "+e.getMessage());}
          finally{try{if(renderer!=null)renderer.close();}catch(Exception ignored){}try{if(input!=null)input.close();}catch(Exception ignored){}}
        }
      });
      String imageHtml=html.replace("width=device-width,initial-scale=1","width=794,initial-scale=1,maximum-scale=1,user-scalable=no").replace("width=device-width, initial-scale=1","width=794, initial-scale=1, maximum-scale=1, user-scalable=no").replace("@media print","@media all")+"<style>.report-page-number{display:none!important}</style>";
      view.loadDataWithBaseURL("https://localhost/",imageHtml,"text/html","UTF-8",null);
      handler.postDelayed(()->{if(!finished.get())fail.reject("انتهت مهلة تجهيز صور التقرير بعد 120 ثانية. حاول مرة أخرى.");},120000);
    });
  }
  @PluginMethod public void saveHtmlAsPdf(PluginCall call) {
    final String html=call.getString("html","");
    final String requestedName=call.getString("name","DEEB-report");
    String clean=(requestedName==null||requestedName.trim().isEmpty()?"DEEB-report":requestedName.trim()).replace("/","_").replace(String.valueOf((char)92),"_");
    final String fileName=clean.toLowerCase(java.util.Locale.ROOT).endsWith(".pdf")?clean:clean+".pdf";
    if(html.trim().isEmpty()){call.reject("لا توجد بيانات لتحويلها إلى PDF");return;}
    getActivity().runOnUiThread(()->{
      final Handler handler=new Handler(Looper.getMainLooper());
      final boolean pdfLandscape=html.contains("data-print-orientation=\\"landscape\\"")||html.contains("class=\\"landscape-print\\"");
      final float density=getContext().getResources().getDisplayMetrics().density;
      final int cssPageWidth=pdfLandscape?1123:794,cssPageHeight=pdfLandscape?794:1123;
      final int webWidth=(int)Math.ceil(cssPageWidth*density),webHeight=(int)Math.ceil(cssPageHeight*density);
      final FrameLayout root=(FrameLayout)getActivity().getWindow().getDecorView().findViewById(android.R.id.content);
      if(root==null){call.reject("تعذر تجهيز صفحة التقرير");return;}
      final WebView view=new WebView(getContext());
      final java.util.concurrent.atomic.AtomicBoolean finished=new java.util.concurrent.atomic.AtomicBoolean(false);
      final File temp;
      try{temp=File.createTempFile("deeb-pdf-",".pdf",getContext().getCacheDir());}
      catch(Exception e){view.destroy();call.reject("تعذر إنشاء ملف PDF مؤقت: "+e.getMessage());return;}
      final Runnable cleanup=()->handler.post(()->{
        try{if(view.getParent() instanceof ViewGroup)((ViewGroup)view.getParent()).removeView(view);}catch(Exception ignored){}
        try{view.stopLoading();view.destroy();}catch(Exception ignored){}
        try{if(temp.exists())temp.delete();}catch(Exception ignored){}
      });
      final Uri[] savedUri=new Uri[1];
      final java.util.function.Consumer<String> fail=message->{
        if(finished.compareAndSet(false,true)){
          if(savedUri[0]!=null){try{getContext().getContentResolver().delete(savedUri[0],null,null);}catch(Exception ignored){}}
          cleanup.run();call.reject(message);
        }
      };
      view.setBackgroundColor(Color.WHITE);
      view.setLayerType(View.LAYER_TYPE_SOFTWARE,null);
      view.setVerticalScrollBarEnabled(false);view.setHorizontalScrollBarEnabled(false);
      view.getSettings().setJavaScriptEnabled(true);view.getSettings().setDomStorageEnabled(true);
      view.getSettings().setUseWideViewPort(true);view.getSettings().setLoadWithOverviewMode(false);
      root.addView(view,new FrameLayout.LayoutParams(webWidth,webHeight));
      view.setWebViewClient(new WebViewClient(){
        @Override public void onPageFinished(WebView v,String url){
          waitForReportResources(v,handler,30000,state->{
            if(finished.get())return;
            if(state.startsWith("image-error:")){fail.accept("تعذر تحميل "+state.replaceAll("[^0-9]","")+" صورة؛ لم يتم حفظ PDF ناقص.");return;}
            if(!"ready".equals(state)){fail.accept("لم تكتمل تهيئة التقرير قبل إنشاء PDF ("+state+").");return;}
            try{
              final PrintAttributes.MediaSize media=PrintAttributes.MediaSize.ISO_A4.asPortrait();
              final boolean landscape=html.contains("data-print-orientation=\\"landscape\\"")||html.contains("class=\\"landscape-print\\"");
              final PrintAttributes.MediaSize selected=landscape?PrintAttributes.MediaSize.ISO_A4.asLandscape():media;
              final PrintAttributes attrs=new PrintAttributes.Builder()
                .setMediaSize(selected)
                .setResolution(new PrintAttributes.Resolution("deeb","DEEB",300,300))
                .setColorMode(PrintAttributes.COLOR_MODE_COLOR)
                .setMinMargins(PrintAttributes.Margins.NO_MARGINS)
                .build();
              final PrintDocumentAdapter adapter=v.createPrintDocumentAdapter(fileName);
              final CancellationSignal cancellation=new CancellationSignal();
              final java.util.concurrent.atomic.AtomicBoolean adapterFinished=new java.util.concurrent.atomic.AtomicBoolean(false);
              final Runnable finishAdapter=()->{if(adapterFinished.compareAndSet(false,true)){if(Looper.myLooper()==Looper.getMainLooper())adapter.onFinish();else handler.post(()->adapter.onFinish());}};
              adapter.onStart();
              adapter.onLayout(null,attrs,cancellation,new PrintDocumentAdapter.LayoutResultCallback(){
                @Override public void onLayoutFinished(PrintDocumentInfo info,boolean changed){
                  try{
                    ParcelFileDescriptor descriptor=ParcelFileDescriptor.open(temp,ParcelFileDescriptor.MODE_READ_WRITE|ParcelFileDescriptor.MODE_TRUNCATE);
                    adapter.onWrite(new android.print.PageRange[]{android.print.PageRange.ALL_PAGES},descriptor,cancellation,new PrintDocumentAdapter.WriteResultCallback(){
                      @Override public void onWriteFinished(android.print.PageRange[] pages){
                        try{descriptor.close();}catch(Exception ignored){}
                        finishAdapter.run();
                        try{
                          if(!temp.exists()||temp.length()<500)throw new Exception("ملف PDF الناتج فارغ أو غير مكتمل.");
                          ContentValues values=new ContentValues();
                          values.put(MediaStore.Downloads.DISPLAY_NAME,fileName);
                          values.put(MediaStore.Downloads.MIME_TYPE,"application/pdf");
                          Uri uri=null;File legacy=null;
                          if(Build.VERSION.SDK_INT>=29){
                            values.put(MediaStore.Downloads.RELATIVE_PATH,Environment.DIRECTORY_DOWNLOADS+"/DEEB");
                            values.put(MediaStore.Downloads.IS_PENDING,1);
                            uri=getContext().getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI,values);
                            savedUri[0]=uri;
                            if(uri==null)throw new Exception("تعذر إنشاء ملف PDF في مجلد التنزيلات.");
                            try(java.io.InputStream in=new java.io.FileInputStream(temp);OutputStream out=getContext().getContentResolver().openOutputStream(uri)){
                              if(out==null)throw new Exception("تعذر فتح ملف PDF للحفظ.");
                              byte[] buffer=new byte[8192];int n;while((n=in.read(buffer))!=-1)out.write(buffer,0,n);out.flush();
                            }
                            ContentValues ready=new ContentValues();ready.put(MediaStore.Downloads.IS_PENDING,0);
                            getContext().getContentResolver().update(uri,ready,null,null);savedUri[0]=null;
                          }else{
                            File dir=new File(getContext().getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS),"DEEB");
                            if(!dir.exists()&&!dir.mkdirs())throw new Exception("تعذر إنشاء مجلد التنزيلات.");
                            legacy=new File(dir,fileName);
                            try(java.io.InputStream in=new java.io.FileInputStream(temp);OutputStream out=new FileOutputStream(legacy)){
                              byte[] buffer=new byte[8192];int n;while((n=in.read(buffer))!=-1)out.write(buffer,0,n);out.flush();
                            }
                          }
                          if(finished.compareAndSet(false,true)){
                            cleanup.run();JSObject result=new JSObject();result.put("saved",true);result.put("format","PDF");
                            result.put("fileName",fileName);result.put("location",Build.VERSION.SDK_INT>=29?"Downloads/DEEB":legacy.getAbsolutePath());
                            if(uri!=null)result.put("uri",uri.toString());call.resolve(result);
                          }
                        }catch(Exception error){fail.accept("تعذر حفظ ملف PDF: "+error.getMessage());}
                      }
                      @Override public void onWriteFailed(CharSequence error){try{descriptor.close();}catch(Exception ignored){}finishAdapter.run();fail.accept("تعذر إنشاء صفحات PDF: "+error);}
                      @Override public void onWriteCancelled(){try{descriptor.close();}catch(Exception ignored){}finishAdapter.run();fail.accept("تم إلغاء إنشاء PDF قبل اكتماله.");}
                    });
                  }catch(Exception error){finishAdapter.run();fail.accept("تعذر بدء إنشاء PDF: "+error.getMessage());}
                }
                @Override public void onLayoutFailed(CharSequence error){finishAdapter.run();fail.accept("تعذر تجهيز تخطيط صفحات PDF: "+error);}
                @Override public void onLayoutCancelled(){finishAdapter.run();fail.accept("تم إلغاء تجهيز PDF.");}
              },new android.os.Bundle());
            }catch(Exception error){fail.accept("تعذر تجهيز الطباعة إلى PDF: "+error.getMessage());}
          });
        }
      });
      String pdfHtml=html.replace("width=device-width,initial-scale=1","width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no")
        .replace("width=device-width, initial-scale=1","width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no");
      view.loadDataWithBaseURL("https://localhost/",pdfHtml,"text/html","UTF-8",null);
      handler.postDelayed(()->{if(!finished.get())fail.accept("انتهت مهلة تجهيز ملف PDF بعد 120 ثانية.");},120000);
    });
  }
  @PluginMethod public void printHtml(PluginCall call) {
    final String html=call.getString("html","");
    if(html.trim().isEmpty()){call.reject("لا توجد بيانات للطباعة");return;}
    getActivity().runOnUiThread(()->{
      final java.util.concurrent.atomic.AtomicBoolean settled=new java.util.concurrent.atomic.AtomicBoolean(false);
      final java.util.concurrent.atomic.AtomicBoolean pageReady=new java.util.concurrent.atomic.AtomicBoolean(false);
      final Handler handler=new Handler(Looper.getMainLooper());
      final float density=getContext().getResources().getDisplayMetrics().density;
      final boolean landscape=html.contains("data-print-orientation=\\"landscape\\"")||html.contains("class=\\"landscape-print\\"");
      final int cssPageWidth=landscape?1123:794;
      final int cssPageHeight=landscape?794:(int)Math.round(794.0*297.0/210.0);
      final int webWidth=(int)Math.ceil(cssPageWidth*density);
      final int webPageHeight=(int)Math.ceil(cssPageHeight*density);
      final FrameLayout root=(FrameLayout)getActivity().findViewById(android.R.id.content);
      if(root==null){call.reject("تعذر الوصول إلى نافذة التطبيق لبدء الطباعة");return;}
      final WebView view=new WebView(getContext());
      final Runnable dispose=()->{
        try{view.stopLoading();if(view.getParent() instanceof ViewGroup)((ViewGroup)view.getParent()).removeView(view);view.destroy();}catch(Exception ignored){}
      };
      try {
        view.setBackgroundColor(Color.WHITE);
        view.setAlpha(1f);
        view.setFocusable(false);
        // Run the report print hook that enables page numbers only for multi-page reports.
        view.getSettings().setJavaScriptEnabled(true);
        view.getSettings().setDomStorageEnabled(true);
        view.getSettings().setUseWideViewPort(true);
        view.getSettings().setLoadWithOverviewMode(false);
        view.setInitialScale(100);
        root.addView(view,new FrameLayout.LayoutParams(webWidth,webPageHeight));
        view.setWebViewClient(new WebViewClient(){
          @Override public void onPageFinished(WebView v,String url){
            if(!pageReady.compareAndSet(false,true))return;
            waitForReportResources(v, handler, 30000, state->{
              if(settled.get())return;
              if(state.startsWith("image-error:")){if(settled.compareAndSet(false,true)){dispose.run();call.reject("تعذر تحميل "+state.replaceAll("[^0-9]","")+" صورة مرفقة بالتقرير؛ راجع المرفق ثم أعد الطباعة.");}return;}
              if(!"ready".equals(state)){if(settled.compareAndSet(false,true)){dispose.run();call.reject("لم تكتمل تهيئة الصور والخطوط قبل الطباعة ("+state+").");}return;}
              try{
                // Keep the WebView at one A4 viewport. Android's WebView print adapter
                // paginates the full document itself; expanding the view to the entire
                // scroll height can distort print layout and produce clipped/blank pages.
                int width=webWidth;
                int height=webPageHeight;
                v.setLayoutParams(new FrameLayout.LayoutParams(width,height));
                v.measure(View.MeasureSpec.makeMeasureSpec(width,View.MeasureSpec.EXACTLY),View.MeasureSpec.makeMeasureSpec(height,View.MeasureSpec.EXACTLY));
                v.layout(0,0,width,height);
                PrintManager pm=(PrintManager)getContext().getSystemService(Context.PRINT_SERVICE);
                if(pm==null)throw new Exception("خدمة الطباعة غير متاحة على الجهاز");
                String jobName="DEEB-"+System.currentTimeMillis();
                PrintAttributes attributes=new PrintAttributes.Builder()
                  .setMediaSize(landscape?PrintAttributes.MediaSize.ISO_A4.asLandscape():PrintAttributes.MediaSize.ISO_A4.asPortrait())
                  .setColorMode(PrintAttributes.COLOR_MODE_COLOR)
                  .setResolution(new PrintAttributes.Resolution("DEEB","DEEB",300,300))
                  .setMinMargins(PrintAttributes.Margins.NO_MARGINS)
                  .build();
                PrintJob job=pm.print(jobName,v.createPrintDocumentAdapter(jobName),attributes);
                if(job==null)throw new Exception("لم يستطع أندرويد إنشاء مهمة الطباعة");
                if(settled.compareAndSet(false,true)){
                  JSObject result=new JSObject();result.put("started",true);result.put("orientation",landscape?"landscape":"portrait");result.put("jobName",jobName);call.resolve(result);
                  Runnable cleanup=new Runnable(){@Override public void run(){
                    if(job.isCompleted()||job.isCancelled()||job.isFailed()){dispose.run();}
                    else handler.postDelayed(this,1500);
                  }};
                  handler.postDelayed(cleanup,1500);
                }
              }catch(Exception e){if(settled.compareAndSet(false,true)){dispose.run();call.reject("تعذرت تهيئة الطباعة: "+e.getClass().getSimpleName()+": "+e.getMessage(),e);}}
            });
          }
          @Override public void onReceivedError(WebView v,android.webkit.WebResourceRequest request,android.webkit.WebResourceError error){
            if(request.isForMainFrame()&&settled.compareAndSet(false,true)){dispose.run();call.reject("تعذر تجهيز التقرير للطباعة: "+error.getDescription());}
          }
        });
        String printHtml=html.replace("width=device-width,initial-scale=1","width=794,initial-scale=1,maximum-scale=1,user-scalable=no").replace("width=device-width, initial-scale=1","width=794, initial-scale=1, maximum-scale=1, user-scalable=no");\n        // Heatmap reports must occupy the full A4 portrait sheet in Android WebView print.\n        if(printHtml.contains("خريطة كثافة المرور الجغرافية")){\n          printHtml=printHtml.replace("</head>","<style>@page{size:A4 portrait!important;margin:0!important}@media print{html,body{width:210mm!important;min-width:210mm!important;max-width:210mm!important;margin:0!important;padding:0!important}.bike-sheet-section{display:block!important;box-sizing:border-box!important;width:202mm!important;min-width:202mm!important;max-width:202mm!important;height:289mm!important;margin:0 auto!important;padding:2mm!important;transform:none!important;zoom:1!important}.deeb-report-map{width:100%!important;max-width:100%!important}}</style></head>");\n        }
        view.loadDataWithBaseURL("https://localhost/",printHtml,"text/html","UTF-8",null);
        handler.postDelayed(()->{if(settled.compareAndSet(false,true)){dispose.run();call.reject("انتهت مهلة تجهيز التقرير للطباعة بعد 60 ثانية. تحقق من خدمة الطباعة وحاول مرة أخرى.");}},60000);
      }catch(Exception e){if(settled.compareAndSet(false,true)){dispose.run();call.reject("تعذرت الطباعة: "+e.getClass().getSimpleName()+": "+e.getMessage(),e);}}
    });
  }
}
`;
fs.writeFileSync(path.join(javaDir, "FileExportPlugin.java"), exportPlugin);

const locationPlugin = `package ${packageName};

import android.Manifest;
import android.content.Context;
import android.content.pm.PackageManager;
import android.location.Location;
import android.location.LocationListener;
import android.location.LocationManager;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

@CapacitorPlugin(name = "CurrentLocation", permissions = {
    @Permission(alias = "location", strings = {
        Manifest.permission.ACCESS_FINE_LOCATION,
        Manifest.permission.ACCESS_COARSE_LOCATION
    })
})
public class CurrentLocationPlugin extends Plugin {
    private boolean hasAnyLocationPermission() {
        return getContext().checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED
            || getContext().checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED;
    }

    private boolean hasPreciseLocationPermission() {
        return getContext().checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED;
    }

    @PluginMethod
    public void getCurrentLocation(PluginCall call) {
        if (!hasAnyLocationPermission()) {
            requestPermissionForAlias("location", call, "locationPermissionCallback");
            return;
        }
        locate(call);
    }

    @PermissionCallback
    private void locationPermissionCallback(PluginCall call) {
        if (!hasAnyLocationPermission()) {
            call.reject("إذن الموقع غير مفعّل. اختر السماح أثناء استخدام التطبيق من إعدادات الأذونات.");
            return;
        }
        locate(call);
    }

    @SuppressWarnings("MissingPermission")
    private void locate(PluginCall call) {
        LocationManager manager = (LocationManager) getContext().getSystemService(Context.LOCATION_SERVICE);
        String provider = null;
        try {
            if (hasPreciseLocationPermission() && manager.isProviderEnabled(LocationManager.GPS_PROVIDER)) provider = LocationManager.GPS_PROVIDER;
            else if (manager.isProviderEnabled(LocationManager.NETWORK_PROVIDER)) provider = LocationManager.NETWORK_PROVIDER;
            else if (hasPreciseLocationPermission() && manager.isProviderEnabled(LocationManager.GPS_PROVIDER)) provider = LocationManager.GPS_PROVIDER;
        } catch (Exception ignored) {}
        if (provider == null) {
            call.reject("فعّل خدمة الموقع GPS من إعدادات الجهاز.");
            return;
        }

        final String selectedProvider = provider;
        final Handler handler = new Handler(Looper.getMainLooper());
        final LocationListener[] holder = new LocationListener[1];
        final boolean[] finished = {false};
        Runnable timeout = () -> {
            if (finished[0]) return;
            finished[0] = true;
            if (holder[0] != null) manager.removeUpdates(holder[0]);
            call.reject("انتهت مهلة تحديد الموقع. حاول مرة أخرى في مكان مفتوح.");
        };
        holder[0] = new LocationListener() {
            @Override public void onLocationChanged(Location location) {
                if (finished[0]) return;
                finished[0] = true;
                handler.removeCallbacks(timeout);
                manager.removeUpdates(this);
                JSObject result = new JSObject();
                result.put("latitude", location.getLatitude());
                result.put("longitude", location.getLongitude());
                result.put("accuracy", location.hasAccuracy() ? location.getAccuracy() : 0);
                call.resolve(result);
            }
            @Override public void onProviderEnabled(String name) {}
            @Override public void onProviderDisabled(String name) {}
            @Override public void onStatusChanged(String providerName, int status, Bundle extras) {}
        };
        try {
            manager.requestSingleUpdate(selectedProvider, holder[0], Looper.getMainLooper());
            handler.postDelayed(timeout, 20000);
        } catch (Exception error) {
            finished[0] = true;
            call.reject("تعذر بدء تحديد الموقع: " + error.getMessage());
        }
    }
}
`;
fs.writeFileSync(path.join(javaDir, "CurrentLocationPlugin.java"), locationPlugin);


const activity = `package ${packageName};

import android.content.Intent;
import android.os.Bundle;
import android.webkit.WebView;
import android.content.Context;
import android.content.SharedPreferences;
import org.json.JSONObject;
import org.json.JSONTokener;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        // Must run before BridgeActivity creates the app WebView.
        WebView.enableSlowWholeDocumentDraw();
        registerPlugin(ShareIntentPlugin.class);
        registerPlugin(CurrentLocationPlugin.class);
        registerPlugin(FileExportPlugin.class);

        super.onCreate(savedInstanceState);
        captureSharedText(getIntent(), false);
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        captureSharedText(intent, true);
    }

    private void captureSharedText(Intent intent, boolean dispatchToWeb) {
        if (intent == null || !Intent.ACTION_SEND.equals(intent.getAction())) return;
        String text = intent.getStringExtra(Intent.EXTRA_TEXT);
        if (text == null) {
            CharSequence value = intent.getCharSequenceExtra(Intent.EXTRA_TEXT);
            if (value != null) text = value.toString();
        }
        if (text == null || text.trim().isEmpty()) {
            CharSequence subject = intent.getCharSequenceExtra(Intent.EXTRA_SUBJECT);
            if (subject != null) text = subject.toString();
        }
        if (text == null || text.trim().isEmpty()) return;

        SharedPreferences prefs = getSharedPreferences("deboo16_share", Context.MODE_PRIVATE);
        prefs.edit().putString("pending_text", text).apply();

        if (dispatchToWeb && getBridge() != null && getBridge().getWebView() != null) {
            String js = "window.dispatchEvent(new CustomEvent('deboo-share-intent',{detail:{text:"
                + JSONObject.quote(text) + "}}));";
            getBridge().getWebView().evaluateJavascript(js, null);
        }
    }
}
`;
fs.writeFileSync(path.join(javaDir, "MainActivity.java"), activity);

let manifest = fs.readFileSync(manifestPath, "utf8");
const applicationPattern = /<application[^>]*>/;
const applicationTag = manifest.match(applicationPattern)?.[0];
if (!applicationTag) throw new Error("Could not find Android application manifest element.");
for (const [attribute, value] of [["android:allowBackup", "false"], ["android:usesCleartextTraffic", "false"]]) {
  const attributePattern = new RegExp(attribute + '="[^"]*"');
  if (attributePattern.test(applicationTag)) {
    manifest = manifest.replace(applicationPattern, tag => tag.replace(attributePattern, attribute + '="' + value + '"'));
  } else {
    manifest = manifest.replace(applicationPattern, tag => tag.replace(/>$/, ' ' + attribute + '="' + value + '">'));
  }
}
// Android 9 and earlier require legacy public-storage permission; cap it at API 28.
if (!manifest.includes('android.permission.WRITE_EXTERNAL_STORAGE')) {
  manifest = manifest.replace(/(<manifest\b[^>]*>)/, '$1\n    <uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" android:maxSdkVersion="28" />');
}
for (const permission of ['android.permission.ACCESS_COARSE_LOCATION','android.permission.ACCESS_FINE_LOCATION']) {
  if (!manifest.includes('android:name="' + permission + '"')) {
    manifest = manifest.replace(/(<manifest\b[^>]*>)/, '$1\n    <uses-permission android:name="' + permission + '" />');
  }
}

const activityPattern = /(<activity\b(?=[^>]*android:name="[^"]*MainActivity")[\s\S]*?)(<\/activity>)/;
if (!activityPattern.test(manifest)) throw new Error("Could not find the Capacitor MainActivity in AndroidManifest.xml");
const block = manifest.match(activityPattern)[0];
if (!block.includes('android.intent.action.SEND')) {
  manifest = manifest.replace(activityPattern, (whole, openAndBody, close) =>
    openAndBody + `
            <intent-filter>
                <action android:name="android.intent.action.SEND" />
                <category android:name="android.intent.category.DEFAULT" />
                <data android:mimeType="text/plain" />
            </intent-filter>
        ` + close
  );
}

fs.writeFileSync(manifestPath, manifest);
const gradlePath = path.join(root, "android", "app", "build.gradle");
if (!fs.existsSync(gradlePath)) throw new Error("Android app Gradle file is missing after Capacitor sync.");
let gradle = fs.readFileSync(gradlePath, "utf8");
// Remove remnants from previously generated projects; document scanning is not part of DEEB.
fs.rmSync(path.join(javaDir, "DocumentScannerPlugin.java"), { force: true });
gradle = gradle.replace(/^\s*implementation ["']com\.google\.android\.gms:play-services-mlkit-document-scanner:[^"']+["']\s*$/m, "");
fs.writeFileSync(gradlePath, gradle);
console.log("Configured DEEBO Android sharing, location, and report export.");

