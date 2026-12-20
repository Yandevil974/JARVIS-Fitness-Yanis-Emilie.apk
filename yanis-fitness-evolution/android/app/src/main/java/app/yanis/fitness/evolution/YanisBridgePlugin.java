package app.yanis.fitness.evolution;
import android.content.Context;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
/** Reçoit le résumé du jour (sans photo, poids ni repas) et le garde pour YANIS. */
@CapacitorPlugin(name="YanisBridge")
public class YanisBridgePlugin extends Plugin {
    static final String PREFS="yanis_bridge";
    @PluginMethod public void publish(PluginCall call){
        String json=call.getString("json");
        if(json==null||json.length()>20000||!json.startsWith("{")){call.reject("Résumé invalide.");return;}
        getContext().getSharedPreferences(PREFS,Context.MODE_PRIVATE).edit().putString("summary",json).putLong("at",System.currentTimeMillis()).apply();
        call.resolve();
    }
}
