package com.srujan.dizzi;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.os.Bundle;
import android.util.TypedValue;
import android.view.View;
import android.widget.RemoteViews;
public class RecordWidget extends AppWidgetProvider {
  public void onUpdate(Context c,AppWidgetManager mgr,int[] ids){ for(int id:ids) update(c,mgr,id); }
  public void onAppWidgetOptionsChanged(Context c,AppWidgetManager mgr,int id,Bundle opts){ update(c,mgr,id); }
  static void update(Context c,AppWidgetManager mgr,int id){
    Bundle opts=mgr.getAppWidgetOptions(id);
    int w=opts!=null?opts.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH,250):250;
    int h=opts!=null?opts.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT,110):110;
    RemoteViews v=new RemoteViews(c.getPackageName(),R.layout.widget_record);
    float headline=(w>=220 && h>=120)?28f:(w>=160?25f:22f);
    v.setTextViewTextSize(R.id.headline,TypedValue.COMPLEX_UNIT_SP,headline);
    v.setViewVisibility(R.id.sub,w>=140?View.VISIBLE:View.GONE);
    Intent open=new Intent(c,MainActivity.class); open.putExtra("target","voice");
    open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK|Intent.FLAG_ACTIVITY_CLEAR_TOP);
    v.setOnClickPendingIntent(R.id.root,PendingIntent.getActivity(c,202,open,PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE));
    mgr.updateAppWidget(id,v);
  }
  public static void updateAll(Context c){
    AppWidgetManager mgr=AppWidgetManager.getInstance(c);
    int[] ids=mgr.getAppWidgetIds(new ComponentName(c,RecordWidget.class));
    for(int id:ids) update(c,mgr,id);
  }
}
