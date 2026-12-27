package app.yanis.fitness.evolution;
import android.view.WindowManager;
import com.getcapacitor.JSArray;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import org.json.JSONObject;
/** Séance fiable : écran allumé pendant l'effort et chrono signalé écran éteint. */
@CapacitorPlugin(name="SessionGuard")
public class SessionGuardPlugin extends Plugin {
    @PluginMethod public void keepAwake(PluginCall call){
        final boolean on=Boolean.TRUE.equals(call.getBoolean("on",false));
        getActivity().runOnUiThread(()->{
            if(on)getActivity().getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            else getActivity().getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            call.resolve();
        });
    }
    @PluginMethod public void startTimer(PluginCall call){
        final TimerService.Plan plan=new TimerService.Plan();
        try{
            JSArray cues=call.getArray("cues");
            if(cues==null||cues.length()==0||cues.length()>5000){call.reject("Chrono invalide.");return;}
            long previous=0;
            for(int i=0;i<cues.length();i++){
                JSONObject cue=cues.getJSONObject(i);
                long at=cue.getLong("at");
                if(at<previous){call.reject("Chrono invalide.");return;}
                previous=at;
                plan.cues.add(new TimerService.Cue(at,limit(cue.optString("text","")),cue.optBoolean("soft",false)));
            }
        }catch(Exception error){call.reject("Chrono invalide.");return;}
        plan.title=limit(call.getString("title","Chrono"));
        plan.current=limit(call.getString("current",""));
        plan.voice=Boolean.TRUE.equals(call.getBoolean("voice",false));
        Double rate=call.getDouble("rate",1.0);
        plan.rate=rate==null||rate.isNaN()?1.0f:Math.max(0.5f,Math.min(2.0f,rate.floatValue()));
        getActivity().runOnUiThread(()->{
            // Android peut refuser un démarrage depuis l'arrière-plan : l'appli garde alors son chrono habituel.
            try{TimerService.run(getContext().getApplicationContext(),plan);call.resolve();}
            catch(RuntimeException error){call.reject("Chrono en arrière-plan indisponible.");}
        });
    }
    @PluginMethod public void stopTimer(PluginCall call){
        getActivity().runOnUiThread(()->{TimerService.halt(getContext().getApplicationContext());call.resolve();});
    }
    private static String limit(String text){return text==null?"":text.length()>140?text.substring(0,140):text;}
}
