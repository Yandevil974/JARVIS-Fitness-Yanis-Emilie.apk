package app.yanis.fitness.evolution;
import android.os.Bundle;
import com.getcapacitor.BridgeActivity;
public class MainActivity extends BridgeActivity {
    /** Vrai tant que l'appli est à l'écran : le service du chrono ne double pas ses annonces. */
    static volatile boolean visible=false;
    @Override public void onCreate(Bundle savedInstanceState){
        registerPlugin(JarvisSpeechPlugin.class);
        registerPlugin(JarvisBackupPlugin.class);
        registerPlugin(YanisBridgePlugin.class);
        registerPlugin(SessionGuardPlugin.class);
        super.onCreate(savedInstanceState);
    }
    @Override public void onStart(){super.onStart();visible=true;TimerService.clearEnded(this);}
    @Override public void onStop(){visible=false;super.onStop();}
}
