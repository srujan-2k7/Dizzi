package com.srujan.dizzi;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
public class BootReceiver extends BroadcastReceiver {
  public void onReceive(Context c,Intent i){ NotifyScheduler.reschedule(c); QuoteWidget.updateAll(c); RecordWidget.updateAll(c); }
}
