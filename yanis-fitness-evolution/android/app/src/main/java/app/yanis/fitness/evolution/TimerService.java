package app.yanis.fitness.evolution;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.media.ToneGenerator;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.speech.tts.TextToSpeech;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/**
 * Chrono fiable écran éteint : tant qu'un chrono tourne dans l'appli, ce service
 * garde le processeur éveillé et signale chaque changement d'étape (bip,
 * vibration, voix). Il s'arrête seul à la dernière étape. Aucun réseau, aucune
 * donnée : il ne connaît que des heures et des noms d'étapes.
 */
public class TimerService extends Service {
    static final class Cue {
        final long at; final String text; final boolean soft;
        /** soft : rappel du chrono, dit seulement (une minute, trente, quinze, décompte). */
        Cue(long at, String text, boolean soft){this.at=at;this.text=text;this.soft=soft;}
    }
    static final class Plan {
        final List<Cue> cues=new ArrayList<>();
        String title="Chrono"; String current=""; boolean voice=false; float rate=1.0f;
    }
    private static final String RUNNING="chrono-en-cours", ENDED="chrono-fin";
    private static final int RUNNING_ID=7101, ENDED_ID=7102;
    private static final long MAX_MS=4L*60*60*1000;
    private static TimerService instance;
    private static Plan next;
    private final Handler handler=new Handler(Looper.getMainLooper());
    private final Runnable tick=this::tick, ending=this::finish;
    private Plan plan;
    private PowerManager.WakeLock lock;
    private TextToSpeech tts;
    private boolean ttsReady=false;
    private AudioFocusRequest focus;

    static boolean running(){return instance!=null;}

    /** À appeler sur le fil principal. */
    static void run(Context context, Plan plan){
        clearEnded(context);
        if(instance!=null){instance.replace(plan);return;}
        next=plan;
        context.startForegroundService(new Intent(context,TimerService.class));
    }
    static void halt(Context context){
        next=null;
        clearEnded(context);
        if(instance!=null)instance.finish();
    }
    static void clearEnded(Context context){
        NotificationManager manager=context.getSystemService(NotificationManager.class);
        if(manager!=null)manager.cancel(ENDED_ID);
    }

    @Override public IBinder onBind(Intent intent){return null;}

    @Override public void onCreate(){
        super.onCreate();
        instance=this;
        NotificationManager manager=getSystemService(NotificationManager.class);
        NotificationChannel running=new NotificationChannel(RUNNING,"Chrono en cours",NotificationManager.IMPORTANCE_LOW);
        running.setDescription("Temps restant pendant une séance.");
        running.setSound(null,null);
        manager.createNotificationChannel(running);
        NotificationChannel ended=new NotificationChannel(ENDED,"Fin de repos et de chrono",NotificationManager.IMPORTANCE_HIGH);
        ended.setDescription("Prévient quand le repos ou le chrono est terminé.");
        ended.setSound(null,null);
        ended.enableVibration(false);
        manager.createNotificationChannel(ended);
        lock=getSystemService(PowerManager.class).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK,"yanisfitness:chrono");
        lock.setReferenceCounted(false);
    }

    @Override public int onStartCommand(Intent intent,int flags,int startId){
        Plan wanted=next; next=null;
        // Android exige l'affichage immédiat, même si le chrono vient d'être arrêté.
        if(plan==null)plan=wanted==null?new Plan():wanted;
        show();
        if(wanted==null&&plan.cues.isEmpty()){finish();return START_NOT_STICKY;}
        if(wanted!=null)replace(wanted);
        return START_NOT_STICKY;
    }

    private void replace(Plan wanted){
        // Une échéance atteinte à l'instant ne doit jamais être perdue par une mise à jour.
        long now=System.currentTimeMillis();
        if(plan!=null&&plan!=wanted)for(int i=0;i<plan.cues.size();i++){
            Cue cue=plan.cues.get(i);
            if(!cue.soft&&cue.at<=now&&now-cue.at<3000)signal(cue,i==plan.cues.size()-1);
        }
        handler.removeCallbacks(ending);
        plan=wanted;
        List<Cue> future=new ArrayList<>();
        for(Cue cue:plan.cues)if(cue.at>now)future.add(cue);
        plan.cues.clear();plan.cues.addAll(future);
        if(plan.cues.isEmpty()){finish();return;}
        if(plan.voice)prepareVoice();
        long last=plan.cues.get(plan.cues.size()-1).at-now;
        lock.acquire(Math.min(MAX_MS,last+15000));
        show();schedule();
    }

    private void schedule(){
        handler.removeCallbacks(tick);
        if(plan==null||plan.cues.isEmpty())return;
        handler.postDelayed(tick,Math.max(0,plan.cues.get(0).at-System.currentTimeMillis()));
    }

    private void tick(){
        if(plan==null)return;
        long now=System.currentTimeMillis();
        Cue due=null;
        // En cas de retard, une vraie étape passe avant un simple rappel.
        while(!plan.cues.isEmpty()&&plan.cues.get(0).at<=now){Cue c=plan.cues.remove(0);if(due==null||!c.soft||due.soft)due=c;}
        if(due==null){schedule();return;}
        boolean last=plan.cues.isEmpty();
        if(due.soft){if(now-due.at<900)say(due.text,plan.rate,0);schedule();return;}
        plan.current=due.text;
        signal(due,last);
        if(last){
            handler.postDelayed(ending,plan.voice&&!MainActivity.visible?6000:1500);
        }else{show();schedule();}
    }

    private void signal(Cue cue,boolean last){
        // À l'écran avec la voix activée, l'appli annonce déjà l'étape.
        if(MainActivity.visible&&plan.voice)return;
        duck();
        try{
            Vibrator vibrator=getSystemService(Vibrator.class);
            long[] pattern=last?new long[]{0,350,150,350,150,500}:new long[]{0,300};
            if(vibrator!=null&&vibrator.hasVibrator())vibrator.vibrate(VibrationEffect.createWaveform(pattern,-1),
                new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).build());
        }catch(RuntimeException ignored){}
        try{
            final ToneGenerator tone=new ToneGenerator(AudioManager.STREAM_MUSIC,95);
            tone.startTone(last?ToneGenerator.TONE_CDMA_ALERT_CALL_GUARD:ToneGenerator.TONE_PROP_BEEP2,last?700:350);
            handler.postDelayed(tone::release,1200);
        }catch(RuntimeException ignored){}
        if(!MainActivity.visible&&plan.voice&&ttsReady&&!cue.text.isEmpty()&&!YanisBridgePlugin.yanisSpeaks(this)){
            say(cue.text,plan.rate,last?750:400);
        }
        if(last&&!MainActivity.visible)notifyEnded(cue.text);
    }

    private void say(String text,float rate,long delay){
        if(MainActivity.visible||!plan.voice||!ttsReady||YanisBridgePlugin.yanisSpeaks(this))return;
        duck();
        handler.postDelayed(()->{if(tts!=null){tts.setSpeechRate(rate);tts.speak(text,TextToSpeech.QUEUE_FLUSH,null,"chrono");}},delay);
    }

    private void prepareVoice(){
        if(tts!=null)return;
        tts=new TextToSpeech(getApplicationContext(),status->{
            if(status==TextToSpeech.SUCCESS&&tts!=null){tts.setLanguage(Locale.FRANCE);ttsReady=true;}
        });
    }

    /** Baisse la musique le temps du signal, puis la rend. */
    private void duck(){
        try{
            AudioManager audio=getSystemService(AudioManager.class);
            if(focus==null)focus=new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK)
                .setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ASSISTANCE_NAVIGATION_GUIDANCE).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build()).build();
            audio.requestAudioFocus(focus);
            handler.removeCallbacks(release);
            handler.postDelayed(release,4000);
        }catch(RuntimeException ignored){}
    }
    private final Runnable release=()->{
        if(focus!=null)getSystemService(AudioManager.class).abandonAudioFocusRequest(focus);
    };

    private PendingIntent open(){
        Intent intent=new Intent(this,MainActivity.class).setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP|Intent.FLAG_ACTIVITY_CLEAR_TOP);
        return PendingIntent.getActivity(this,0,intent,PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);
    }
    private void show(){
        Notification.Builder builder=new Notification.Builder(this,RUNNING)
            .setSmallIcon(R.drawable.ic_stat_chrono).setContentTitle(plan.title).setContentText(plan.current)
            .setOngoing(true).setOnlyAlertOnce(true).setContentIntent(open())
            .setCategory(Notification.CATEGORY_STOPWATCH).setVisibility(Notification.VISIBILITY_PUBLIC);
        Cue step=null;for(Cue cue:plan.cues)if(!cue.soft){step=cue;break;}
        if(step!=null)builder.setWhen(step.at).setShowWhen(true).setUsesChronometer(true).setChronometerCountDown(true);
        if(Build.VERSION.SDK_INT>=31)builder.setForegroundServiceBehavior(Notification.FOREGROUND_SERVICE_IMMEDIATE);
        if(Build.VERSION.SDK_INT>=34)startForeground(RUNNING_ID,builder.build(),ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE);
        else startForeground(RUNNING_ID,builder.build());
    }
    private void notifyEnded(String text){
        Notification notification=new Notification.Builder(this,ENDED)
            .setSmallIcon(R.drawable.ic_stat_chrono).setContentTitle(plan.title).setContentText(text)
            .setAutoCancel(true).setTimeoutAfter(120000).setContentIntent(open())
            .setCategory(Notification.CATEGORY_ALARM).setVisibility(Notification.VISIBILITY_PUBLIC).build();
        getSystemService(NotificationManager.class).notify(ENDED_ID,notification);
    }

    private void finish(){
        handler.removeCallbacks(tick);
        stopForeground(STOP_FOREGROUND_REMOVE);
        stopSelf();
        // Un nouveau chrono lancé avant onDestroy doit démarrer un service neuf.
        if(instance==this)instance=null;
    }
    @Override public void onDestroy(){
        handler.removeCallbacksAndMessages(null);
        release.run();
        if(lock!=null&&lock.isHeld())lock.release();
        if(tts!=null){tts.stop();tts.shutdown();tts=null;}
        if(instance==this)instance=null;
        super.onDestroy();
    }
}
