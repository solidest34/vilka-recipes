package com.vilka.recipes;
import android.app.Activity;
import android.os.Bundle;
import android.webkit.*;
import java.io.*;

public class MainActivity extends Activity {
    private WebView browser;
    public void onCreate(Bundle state) {
        super.onCreate(state);
        browser = new WebView(this);
        browser.setOnApplyWindowInsetsListener((v,i)->{
            v.setPadding(i.getSystemWindowInsetLeft(),i.getSystemWindowInsetTop(),
                         i.getSystemWindowInsetRight(),i.getSystemWindowInsetBottom());
            return i;
        });
        setContentView(browser);
        WebSettings settings = browser.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setBlockNetworkLoads(true);
        browser.setWebViewClient(new WebViewClient());
        try (InputStream stream = getAssets().open("index.html")) {
            ByteArrayOutputStream data = new ByteArrayOutputStream();
            byte[] buf = new byte[16384];
            int len;
            while ((len=stream.read(buf))!=-1) data.write(buf,0,len);
            browser.loadDataWithBaseURL("https://vilka.invalid/",data.toString("UTF-8"),
                                        "text/html","UTF-8",null);
        } catch (IOException ex) { throw new IllegalStateException(ex); }
    }
    public void onBackPressed() {
        browser.evaluateJavascript("(()=>{const b=document.querySelector('[aria-label=\"Назад\"]');if(b)b.click();return !!b})()",
            handled->{if(!"true".equals(handled))finish();});
    }
}
