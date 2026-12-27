package com.alafiyahhospital.pregnancycare;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.media.AudioAttributes;
import android.media.RingtoneManager;
import android.net.Uri;
import android.os.Build;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.Calendar;

public class ReminderReceiver extends BroadcastReceiver {
    public static final String CHANNEL_ID = "pregnancy_care_alerts_v1";
    public static final String PREFS_NAME = "pregnancy_care_alarms";
    public static final String KEY_ALARMS_JSON = "alarms_json";
    public static final String KEY_ENABLED = "alarms_enabled";

    @Override
    public void onReceive(Context context, Intent intent) {
        if (intent == null) return;

        // Re-schedule all saved alarms after device reboot
        if (Intent.ACTION_BOOT_COMPLETED.equals(intent.getAction())) {
            rescheduleAllFromPrefs(context);
            return;
        }

        String title = intent.getStringExtra("title");
        String body = intent.getStringExtra("body");
        int notifId = intent.getIntExtra("notifId", 1001);
        boolean repeatDaily = intent.getBooleanExtra("repeatDaily", false);
        int hour = intent.getIntExtra("hour", 9);
        int minute = intent.getIntExtra("minute", 0);

        if (title == null || title.isEmpty()) {
            title = "প্রেগন্যান্সি কেয়ার রিমাইন্ডার";
        }
        if (body == null || body.isEmpty()) {
            body = "আম্মু, এখন আপনার ওষুধ খাওয়ার সময় হয়েছে।";
        }

        showSoundNotification(context, notifId, title, body);

        // Schedule next day's alarm automatically so Doze mode never skips a day
        if (repeatDaily) {
            scheduleDailyAlarm(context, notifId, title, body, hour, minute, true);
        }
    }

    public static void ensureChannel(Context context) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationManager nm = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm == null) return;
            NotificationChannel existing = nm.getNotificationChannel(CHANNEL_ID);
            if (existing != null) return;

            Uri soundUri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION);
            AudioAttributes audioAttr = new AudioAttributes.Builder()
                    .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                    .setUsage(AudioAttributes.USAGE_NOTIFICATION_RINGTONE)
                    .build();

            NotificationChannel ch = new NotificationChannel(
                    CHANNEL_ID,
                    "ওষুধ ও মাতৃসেবা রিমাইন্ডার",
                    NotificationManager.IMPORTANCE_HIGH
            );
            ch.setDescription("নির্ধারিত সময়ে ওষুধ ও আম্মুর বার্তার রিং ও অ্যালার্ট");
            ch.enableVibration(true);
            ch.setVibrationPattern(new long[]{0, 350, 200, 350, 200, 450});
            ch.setSound(soundUri, audioAttr);
            ch.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
            nm.createNotificationChannel(ch);
        }
    }

    public static void showSoundNotification(Context context, int notifId, String title, String body) {
        ensureChannel(context);
        NotificationManager nm = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;

        Intent openIntent = new Intent(context, MainActivity.class);
        openIntent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        int piFlags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            piFlags |= PendingIntent.FLAG_IMMUTABLE;
        }
        PendingIntent contentPi = PendingIntent.getActivity(context, notifId, openIntent, piFlags);

        Uri soundUri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION);

        Notification.Builder builder = Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
                ? new Notification.Builder(context, CHANNEL_ID)
                : new Notification.Builder(context);

        builder.setSmallIcon(R.mipmap.ic_launcher)
                .setContentTitle(title)
                .setContentText(body)
                .setStyle(new Notification.BigTextStyle().bigText(body))
                .setAutoCancel(true)
                .setContentIntent(contentPi);

        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) {
            builder.setSound(soundUri)
                    .setVibrate(new long[]{0, 350, 200, 350})
                    .setPriority(Notification.PRIORITY_HIGH);
        }

        nm.notify(notifId, builder.build());
    }

    public static void scheduleDailyAlarm(Context context, int requestCode, String title, String body, int hour, int minute, boolean forceTomorrow) {
        AlarmManager am = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;

        Calendar cal = Calendar.getInstance();
        cal.set(Calendar.HOUR_OF_DAY, hour);
        cal.set(Calendar.MINUTE, minute);
        cal.set(Calendar.SECOND, 0);
        cal.set(Calendar.MILLISECOND, 0);
        if (forceTomorrow || cal.getTimeInMillis() <= System.currentTimeMillis() + 3000) {
            cal.add(Calendar.DAY_OF_YEAR, 1);
        }

        Intent i = new Intent(context, ReminderReceiver.class);
        i.putExtra("notifId", requestCode);
        i.putExtra("title", title);
        i.putExtra("body", body);
        i.putExtra("repeatDaily", true);
        i.putExtra("hour", hour);
        i.putExtra("minute", minute);

        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            flags |= PendingIntent.FLAG_IMMUTABLE;
        }
        PendingIntent pi = PendingIntent.getBroadcast(context, requestCode, i, flags);

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, cal.getTimeInMillis(), pi);
        } else {
            am.set(AlarmManager.RTC_WAKEUP, cal.getTimeInMillis(), pi);
        }
    }

    public static void scheduleOneShotInSeconds(Context context, int requestCode, String title, String body, int delaySec) {
        AlarmManager am = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;

        long triggerAt = System.currentTimeMillis() + (delaySec * 1000L);
        Intent i = new Intent(context, ReminderReceiver.class);
        i.putExtra("notifId", requestCode);
        i.putExtra("title", title);
        i.putExtra("body", body);
        i.putExtra("repeatDaily", false);

        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            flags |= PendingIntent.FLAG_IMMUTABLE;
        }
        PendingIntent pi = PendingIntent.getBroadcast(context, requestCode, i, flags);

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAt, pi);
        } else {
            am.set(AlarmManager.RTC_WAKEUP, triggerAt, pi);
        }
    }

    public static void cancelAlarmRange(Context context, int fromCode, int toCode) {
        AlarmManager am = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        int flags = PendingIntent.FLAG_NO_CREATE;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            flags |= PendingIntent.FLAG_IMMUTABLE;
        }
        for (int code = fromCode; code <= toCode; code++) {
            Intent i = new Intent(context, ReminderReceiver.class);
            PendingIntent pi = PendingIntent.getBroadcast(context, code, i, flags);
            if (pi != null) {
                am.cancel(pi);
                pi.cancel();
            }
        }
    }

    public static void rescheduleAllFromPrefs(Context context) {
        SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        boolean enabled = prefs.getBoolean(KEY_ENABLED, true);
        cancelAlarmRange(context, 2000, 2060);
        if (!enabled) return;

        // Always schedule 1 gentle daily emotional reminder at 09:30 AM
        scheduleDailyAlarm(
                context,
                2000,
                "প্রেগন্যান্সি কেয়ার · আম্মুর জন্য আজকের বার্তা",
                "আম্মু, আজকের ভালোবাসার বার্তা ও ওষুধের সময়সূচী দেখে নাও!",
                9,
                30,
                false
        );

        String json = prefs.getString(KEY_ALARMS_JSON, "[]");
        try {
            JSONArray arr = new JSONArray(json);
            int code = 2001;
            for (int idx = 0; idx < arr.length() && code <= 2060; idx++) {
                JSONObject obj = arr.getJSONObject(idx);
                String title = obj.optString("title", "ওষুধ খাওয়ার সময় হয়েছে, আম্মু!");
                String body = obj.optString("body", "নির্ধারিত ওষুধ খাওয়ার সময় হয়েছে।");
                int hour = obj.optInt("hour", 9);
                int minute = obj.optInt("minute", 0);
                scheduleDailyAlarm(context, code++, title, body, hour, minute, false);
            }
        } catch (Exception ignored) {
        }
    }
}
