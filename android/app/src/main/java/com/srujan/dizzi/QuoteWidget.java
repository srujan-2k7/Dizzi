package com.srujan.dizzi;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.res.Configuration;
import android.os.Bundle;
import android.util.TypedValue;
import android.view.View;
import android.widget.RemoteViews;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
public class QuoteWidget extends AppWidgetProvider {
  public void onUpdate(Context c,AppWidgetManager mgr,int[] ids){ for(int id:ids) update(c,mgr,id); }
  public void onAppWidgetOptionsChanged(Context c,AppWidgetManager mgr,int id,Bundle opts){ update(c,mgr,id); }
  static void update(Context c,AppWidgetManager mgr,int id){
    boolean night=(c.getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK)==Configuration.UI_MODE_NIGHT_YES;
    Bundle opts=mgr.getAppWidgetOptions(id);
    int w=opts!=null?opts.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH,250):250;
    int h=opts!=null?opts.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT,110):110;
    RemoteViews v=new RemoteViews(c.getPackageName(),R.layout.widget_quote);
    String[] q=Quotes.today();
    v.setTextViewText(R.id.quote,q[0]);
    v.setTextViewText(R.id.author,q[1]);
    v.setTextViewText(R.id.date,new SimpleDateFormat("EEE d MMM",Locale.ENGLISH).format(new Date()).toUpperCase(Locale.ENGLISH));
    v.setInt(R.id.root,"setBackgroundResource",night?R.drawable.widget_dark:R.drawable.widget_light);
    v.setTextColor(R.id.quote,night?0xFFF5F5F3:0xFF111111);
    v.setTextColor(R.id.author,night?0xFFA3A3A3:0xFF777570);
    v.setTextColor(R.id.date,night?0xFF8E8E8E:0xFF8A8880);
    v.setTextColor(R.id.brand,night?0xFF6E6E6E:0xFFA3A19A);
    // Size-aware type so 2x2 never clips and 4x2 breathes.
    float size;
    if(w>=260 && h>=130) size=19f;
    else if(w>=190) size=17f;
    else if(w>=150) size=15.5f;
    else size=14.5f;
    if(q[0].length()>115) size-=1.5f;
    else if(q[0].length()>95) size-=0.5f;
    v.setTextViewTextSize(R.id.quote,TypedValue.COMPLEX_UNIT_SP,size);
    v.setInt(R.id.quote,"setMaxLines",h>=150?5:(h>=120?4:3));
    v.setViewVisibility(R.id.date,w>=170?View.VISIBLE:View.GONE);
    v.setViewVisibility(R.id.brand,w>=170?View.VISIBLE:View.GONE);
    Intent open=new Intent(c,MainActivity.class); open.putExtra("target","quote");
    open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK|Intent.FLAG_ACTIVITY_CLEAR_TOP);
    v.setOnClickPendingIntent(R.id.root,PendingIntent.getActivity(c,201,open,PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE));
    mgr.updateAppWidget(id,v);
  }
  public static void updateAll(Context c){
    AppWidgetManager mgr=AppWidgetManager.getInstance(c);
    int[] ids=mgr.getAppWidgetIds(new ComponentName(c,QuoteWidget.class));
    for(int id:ids) update(c,mgr,id);
  }
}
