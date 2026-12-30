package app.yanis.fitness.evolution;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.lang.ref.WeakReference;
import org.json.JSONArray;
import org.json.JSONObject;
/**
 * Échanges avec YANIS. Vers YANIS : le résumé du jour (sans photo ni poids), le compte rendu du coach
 * et le résultat de la dernière commande. Depuis YANIS : des commandes en liste fermée, vérifiées dans l'appli.
 */
@CapacitorPlugin(name="YanisBridge")
public class YanisBridgePlugin extends Plugin {
    static final String PREFS="yanis_bridge";
    private static final int MAX_WAITING=8;
    private static final long FRESH_MS=120000L;
    private static volatile WeakReference<YanisBridgePlugin> live=new WeakReference<>(null);
    private volatile boolean listening=false;
    @Override public void load(){live=new WeakReference<>(this);}
    @Override protected void handleOnDestroy(){if(live.get()==this)live=new WeakReference<>(null);}
    static SharedPreferences prefs(Context c){return c.getSharedPreferences(PREFS,Context.MODE_PRIVATE);}
    /** YANIS signale sa présence toutes les 20 s : sa voix remplace celle de Fitness. Sans nouvelles, Fitness reparle. */
    static final long YANIS_VOICE_MS=35000L;
    static void yanisPresence(Context c,boolean on){prefs(c).edit().putLong("yanisUntil",on?System.currentTimeMillis()+YANIS_VOICE_MS:0L).putLong("quietUntil",0L).apply();}
    static boolean yanisSpeaks(Context c){return prefs(c).getLong("yanisUntil",0L)>System.currentTimeMillis();}
    @PluginMethod public void publish(PluginCall call){
        String json=call.getString("json"),kind=call.getString("kind","summary");
        if(!"summary".equals(kind)&&!"coach".equals(kind)&&!"result".equals(kind)&&!"program".equals(kind)){call.reject("Genre inconnu.");return;}
        if(json==null||json.length()>60000||!json.startsWith("{")){call.reject("Résumé invalide.");return;}
        prefs(getContext()).edit().putString(kind,json).putLong("at",System.currentTimeMillis()).commit();
        call.resolve();
    }
    /** Il a coupé YANIS lui-même : pas d'appel pendant une heure, sauf s'il le rouvre. */
    static final long QUIET_MS=3600000L, CALL_GAP_MS=60000L;
    static void yanisLeft(Context c,boolean quiet){prefs(c).edit().putLong("yanisUntil",0L).putLong("quietUntil",quiet?System.currentTimeMillis()+QUIET_MS:0L).apply();}
    /** YANIS est la seule voix : s'il n'est pas là, Fitness ouvre sa conversation. Il rend l'écran aussitôt. */
    @PluginMethod public void callYanis(PluginCall call){
        SharedPreferences s=prefs(getContext());
        long now=System.currentTimeMillis();
        String why="";
        if(yanisSpeaks(getContext()))why="present";
        else if(s.getLong("quietUntil",0L)>now)why="quiet";
        else if(!MainActivity.visible)why="hidden";
        else if(now-s.getLong("callAt",0L)<CALL_GAP_MS)why="wait";
        else try{
            Intent i=getContext().getPackageManager().getLaunchIntentForPackage(YanisBridgeProvider.YANIS_PKG);
            if(i==null)why="absent";
            else{s.edit().putLong("callAt",now).commit();getActivity().startActivity(i.putExtra("yanis_sport",true).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK|Intent.FLAG_ACTIVITY_NO_ANIMATION));why="called";}
        }catch(Exception e){why="error";}
        call.resolve(new JSObject().put("state",why));
    }
    /** Ouvre YANIS sur « Parler » : la demande reste dite à la voix, rien n'est envoyé d'ici. */
    @PluginMethod public void openYanis(PluginCall call){
        boolean ok=false;
        try{
            Intent i=getContext().getPackageManager().getLaunchIntentForPackage(YanisBridgeProvider.YANIS_PKG);
            if(i!=null){getContext().startActivity(i.putExtra("yanis_voice",true).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));ok=true;}
        }catch(Exception e){ok=false;}
        call.resolve(new JSObject().put("ok",ok));
    }
    /** Commandes reçues pendant que l'appli était fermée. Celles qui datent sont oubliées, sauf une proposition de Claude. */
    @PluginMethod public void takePending(PluginCall call){
        listening=true;
        JSArray out=new JSArray();
        synchronized(YanisBridgePlugin.class){
            JSONArray all=waiting(getContext());
            long now=System.currentTimeMillis();
            for(int i=0;i<all.length();i++){
                JSONObject o=all.optJSONObject(i);if(o==null)continue;
                String url=o.optString("url");
                if(url.contains("do=claude")||url.contains("do=program")||now-o.optLong("at")<FRESH_MS)out.put(url);
            }
            prefs(getContext()).edit().remove("waiting").commit();
        }
        call.resolve(new JSObject().put("urls",out));
    }
    private static JSONArray waiting(Context c){try{return new JSONArray(prefs(c).getString("waiting","[]"));}catch(Exception e){return new JSONArray();}}
    /** Vrai si l'appli est à l'écran et a reçu la commande tout de suite ; sinon elle est gardée pour la prochaine ouverture. */
    static boolean deliver(Context c,String url){
        YanisBridgePlugin p=live.get();
        if(p!=null&&p.listening&&MainActivity.visible){
            p.notifyListeners("yanisCommand",new JSObject().put("url",url));
            return true;
        }
        // Un simple signe de présence n'a de sens qu'à l'écran : il ne prend pas la place d'une vraie commande.
        if(url.startsWith("yanisfit://cmd/coach?do=presence&"))return false;
        synchronized(YanisBridgePlugin.class){
            JSONArray all=waiting(c),keep=new JSONArray();
            for(int i=Math.max(0,all.length()-MAX_WAITING+1);i<all.length();i++)keep.put(all.opt(i));
            try{keep.put(new JSONObject().put("url",url).put("at",System.currentTimeMillis()));}catch(Exception e){return false;}
            prefs(c).edit().putString("waiting",keep.toString()).commit();
        }
        return false;
    }
}
