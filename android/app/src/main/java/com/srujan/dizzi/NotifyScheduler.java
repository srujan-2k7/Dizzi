package com.srujan.dizzi;
import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import java.util.Calendar;
import java.util.Random;
public class NotifyScheduler {
  public static SharedPreferences prefs(Context c){ return c.getSharedPreferences("dizzi_notify",Context.MODE_PRIVATE); }
  public static void sync(Context c,boolean enabled,boolean random,String time,String quote,String author){
    prefs(c).edit().putBoolean("enabled",enabled).putBoolean("random",random).putString("time",time).putString("quote",quote).putString("author",author).apply();
    cancelAll(c);
    if(enabled) scheduleAll(c);
  }
  public static void reschedule(Context c){ if(prefs(c).getBoolean("enabled",false)){ cancelAll(c); scheduleAll(c); } }
  static PendingIntent pi(Context c,int code,String kind,String title,String body,String target){
    Intent i=new Intent(c,NotifyReceiver.class);
    i.putExtra("kind",kind); i.putExtra("title",title); i.putExtra("body",body); i.putExtra("target",target);
    return PendingIntent.getBroadcast(c,code,i,PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);
  }
  static void cancelAll(Context c){
    AlarmManager am=(AlarmManager)c.getSystemService(Context.ALARM_SERVICE); if(am==null) return;
    for(int code=100;code<=103;code++) am.cancel(pi(c,code,"","","",""));
  }
  static long nextAt(int h,int m,int addDays){
    Calendar cal=Calendar.getInstance(); cal.add(Calendar.DAY_OF_YEAR,addDays);
    cal.set(Calendar.HOUR_OF_DAY,h); cal.set(Calendar.MINUTE,m); cal.set(Calendar.SECOND,0); cal.set(Calendar.MILLISECOND,0);
    if(addDays==0 && cal.getTimeInMillis()<=System.currentTimeMillis()) cal.add(Calendar.DAY_OF_YEAR,1);
    return cal.getTimeInMillis();
  }
  static void scheduleAll(Context c){
    AlarmManager am=(AlarmManager)c.getSystemService(Context.ALARM_SERVICE); if(am==null) return;
    SharedPreferences p=prefs(c);
    String[] parts=p.getString("time","08:00").split(":");
    int h=8,m=0; try{h=Integer.parseInt(parts[0]); m=Integer.parseInt(parts[1]);}catch(Exception ignored){}
    String[] q=Quotes.today();
    String quote=p.getString("quote",""); if(quote==null||quote.isEmpty()) quote=q[0];
    String author=p.getString("author",""); if(author==null||author.isEmpty()) author=q[1];
    am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,nextAt(h,m,0),pi(c,100,"quote","Dizzi daily quote",quote+" — "+author,"quote"));
    if(!p.getBoolean("random",true)) return;
    // 3 gentle nudges, seeded by date so stable within a day, windows 10-12, 13-16, 17-20. Quiet hours respected.
    Calendar now=Calendar.getInstance();
    long seed=now.get(Calendar.YEAR)*1000L+now.get(Calendar.DAY_OF_YEAR);
    Random r=new Random(seed);
    String[][] msgs={
      {"Dizzi is listening","Drop one thought before it runs away.","capture"},
      {"Old idea check","Still exciting? Reflect for one minute.","reflect"},
      {"Tiny journal moment","How was today, honestly?","journal"}};
    int[][] win={{10,12},{13,16},{17,20}};
    for(int i=0;i<3;i++){
      int hour=win[i][0]+r.nextInt(win[i][1]-win[i][0]);
      int min=r.nextInt(60);
      long when=nextAt(hour,min,0);
      // If today's slot passed, nextAt moved to tomorrow: still max 3/day, spaced.
      am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,when,pi(c,101+i,msgs[i][2],msgs[i][0],msgs[i][1],msgs[i][2]));
    }
  }
}
