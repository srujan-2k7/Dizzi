package com.srujan.dizzi;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
public class NotifyReceiver extends BroadcastReceiver {
  public void onReceive(Context c,Intent intent){
    if(!NotifyScheduler.prefs(c).getBoolean("enabled",false)) return;
    int hour=java.util.Calendar.getInstance().get(java.util.Calendar.HOUR_OF_DAY);
    String kind=intent.getStringExtra("kind");
    // Quiet hours for random nudges: night no notifications. Daily quote uses user set time.
    if(!"quote".equals(kind) && (hour<10 || hour>=20)){ NotifyScheduler.reschedule(c); return; }
    NotificationManager nm=(NotificationManager)c.getSystemService(Context.NOTIFICATION_SERVICE);
    if(nm==null) return;
    if(Build.VERSION.SDK_INT>=26){
      NotificationChannel ch=new NotificationChannel("dizzi_gentle","Dizzi gentle reminders",NotificationManager.IMPORTANCE_DEFAULT);
      ch.setDescription("Daily quote and gentle thought prompts");
      nm.createNotificationChannel(ch);
    }
    String target=intent.getStringExtra("target");
    Intent open=new Intent(c,MainActivity.class);
    open.putExtra("target",target==null?"":target);
    open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK|Intent.FLAG_ACTIVITY_CLEAR_TOP|Intent.FLAG_ACTIVITY_SINGLE_TOP);
    PendingIntent pi=PendingIntent.getActivity(c,(target==null?0:target.hashCode()),open,PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);
    Notification.Builder b=Build.VERSION.SDK_INT>=26?new Notification.Builder(c,"dizzi_gentle"):new Notification.Builder(c);
    b.setSmallIcon(R.mipmap.ic_launcher)
     .setContentTitle(intent.getStringExtra("title"))
     .setContentText(intent.getStringExtra("body"))
     .setStyle(new Notification.BigTextStyle().bigText(intent.getStringExtra("body")))
     .setContentIntent(pi).setAutoCancel(true);
    try{ nm.notify((int)(System.currentTimeMillis()%100000),b.build()); }catch(Exception ignored){}
    NotifyScheduler.reschedule(c);
  }
}
