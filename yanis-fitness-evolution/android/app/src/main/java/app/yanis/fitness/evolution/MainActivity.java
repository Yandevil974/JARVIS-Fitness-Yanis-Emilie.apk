package app.yanis.fitness.evolution;
import android.os.Bundle;
import com.getcapacitor.BridgeActivity;
public class MainActivity extends BridgeActivity {
    @Override public void onCreate(Bundle savedInstanceState){
        registerPlugin(JarvisSpeechPlugin.class);
        registerPlugin(JarvisBackupPlugin.class);
        registerPlugin(YanisBridgePlugin.class);
        super.onCreate(savedInstanceState);
    }
}
