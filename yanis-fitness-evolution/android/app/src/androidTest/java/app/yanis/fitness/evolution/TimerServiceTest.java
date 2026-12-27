package app.yanis.fitness.evolution;
import static org.junit.Assert.*;
import android.app.NotificationManager;
import android.content.Context;
import android.os.SystemClock;
import android.service.notification.StatusBarNotification;
import androidx.test.core.app.ActivityScenario;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;
import java.io.FileInputStream;
import org.junit.Test;
import org.junit.runner.RunWith;
/** Sur un vrai Android : le chrono va au bout écran éteint, prévient, puis s'arrête seul. */
@RunWith(AndroidJUnit4.class)
public class TimerServiceTest {
    private final Context app=InstrumentationRegistry.getInstrumentation().getTargetContext();
    private void shell(String command) throws Exception{
        try(FileInputStream in=new FileInputStream(InstrumentationRegistry.getInstrumentation().getUiAutomation().executeShellCommand(command).getFileDescriptor())){while(in.read()!=-1){}}
        // Lecture parfois interrompue par UiAutomation au démarrage : la commande est déjà partie.
        catch(java.io.InterruptedIOException ignored){Thread.interrupted();SystemClock.sleep(500);}
    }
    private void main(Runnable action){InstrumentationRegistry.getInstrumentation().runOnMainSync(action);}
    private boolean shown(int id){
        for(StatusBarNotification n:app.getSystemService(NotificationManager.class).getActiveNotifications())if(n.getId()==id)return true;
        return false;
    }
    private void until(String what,long ms,java.util.function.BooleanSupplier ok){
        long end=SystemClock.elapsedRealtime()+ms;
        while(SystemClock.elapsedRealtime()<end){if(ok.getAsBoolean())return;SystemClock.sleep(100);}
        fail(what);
    }
    private TimerService.Plan plan(int... seconds){
        TimerService.Plan p=new TimerService.Plan();p.title="Repos en cours";p.voice=true;
        long now=System.currentTimeMillis();
        int previous=0;
        for(int s:seconds){
            // Rappels du chrono avant chaque fin : dits seulement, ils ne terminent jamais le chrono.
            for(int left=Math.min(5,s-previous-1);left>0;left--)p.cues.add(new TimerService.Cue(now+(s-left)*1000L,String.valueOf(left),true));
            p.cues.add(new TimerService.Cue(now+s*1000L,"Étape "+s,false));previous=s;
        }
        return p;
    }
    @Test public void screenOffTimerRunsToTheEnd() throws Exception{
        if(android.os.Build.VERSION.SDK_INT>=33)shell("pm grant "+app.getPackageName()+" android.permission.POST_NOTIFICATIONS");
        shell("input keyevent KEYCODE_WAKEUP");shell("wm dismiss-keyguard");
        try(ActivityScenario<MainActivity> scenario=ActivityScenario.launch(MainActivity.class)){
            until("Appli visible",30000,()->MainActivity.visible);
            main(()->TimerService.run(app,plan(6,12)));
            until("Chrono affiché",5000,()->TimerService.running()&&shown(7101));
            shell("input keyevent KEYCODE_SLEEP");
            until("Appli masquée",8000,()->!MainActivity.visible);
            until("Fin signalée écran éteint",20000,()->shown(7102));
            until("Service arrêté seul",15000,()->!TimerService.running());
            assertFalse("Notification permanente retirée",shown(7101));
            shell("input keyevent KEYCODE_WAKEUP");shell("wm dismiss-keyguard");
            until("Retour à l'écran",15000,()->MainActivity.visible);
            until("Alerte effacée au retour",5000,()->!shown(7102));
            // Pause, reprise et nouveau repos enchaînés.
            main(()->TimerService.run(app,plan(60)));
            until("Second chrono",5000,()->shown(7101));
            main(()->TimerService.halt(app));
            until("Arrêt volontaire",5000,()->!TimerService.running()&&!shown(7101));
            main(()->{TimerService.run(app,plan(60));TimerService.halt(app);TimerService.run(app,plan(3));});
            until("Enchaînement rapide",5000,TimerService::running);
            until("Fin normale",15000,()->!TimerService.running());
        }
    }
}
