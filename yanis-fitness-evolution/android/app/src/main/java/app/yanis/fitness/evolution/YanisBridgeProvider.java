package app.yanis.fitness.evolution;
import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.content.pm.Signature;
import android.database.Cursor;
import android.net.Uri;
import android.os.Binder;
import android.os.Build;
import android.os.Bundle;
import java.security.MessageDigest;
/**
 * Résumés et commandes du coach réservés à YANIS : le paquet appelant (com.yanis.arc) ET son certificat
 * de signature sont vérifiés. Aucune autre application n'obtient quoi que ce soit.
 */
public class YanisBridgeProvider extends ContentProvider {
    static final String YANIS_PKG="com.yanis.arc";
    static final String YANIS_CERT="541cd14f3e620cb1dae750f893050576349cff341e5a5fc2dca335a1a8b160bd";
    @Override public boolean onCreate(){return true;}
    @Override public Bundle call(String method,String arg,Bundle extras){
        Bundle out=new Bundle();
        boolean read="summary".equals(method)||"coach".equals(method)||"result".equals(method)||"program".equals(method);
        if(!read&&!"command".equals(method)){out.putBoolean("ok",false);out.putString("message","Méthode inconnue.");return out;}
        if(!callerIsYanis()){out.putBoolean("ok",false);out.putString("message","Appelant non autorisé.");return out;}
        Context ctx=getContext();
        if("command".equals(method)){
            // Seulement les commandes du coach : l'appli vérifie ensuite chaque valeur.
            if(ctx==null||arg==null||arg.length()>120000||!arg.startsWith("yanisfit://cmd/coach?")){out.putBoolean("ok",false);out.putString("message","Commande refusée.");return out;}
            if(arg.startsWith("yanisfit://cmd/coach?do=presence&")){
                if(arg.contains("&on=0"))YanisBridgePlugin.yanisLeft(ctx,arg.contains("&quiet=1"));else YanisBridgePlugin.yanisPresence(ctx,true);
            }
            out.putBoolean("live",YanisBridgePlugin.deliver(ctx,arg));
            out.putBoolean("ok",true);
            return out;
        }
        String json=ctx==null?null:YanisBridgePlugin.prefs(ctx).getString(method,null);
        out.putBoolean("ok",true);
        out.putString("json",json==null?"{\"v\":1,\"ready\":false}":json);
        return out;
    }
    private boolean callerIsYanis(){
        try{
            Context ctx=getContext();if(ctx==null)return false;
            PackageManager pm=ctx.getPackageManager();
            String[] pkgs=pm.getPackagesForUid(Binder.getCallingUid());
            if(pkgs==null)return false;
            for(String pkg:pkgs){
                if(!YANIS_PKG.equals(pkg))continue;
                Signature[] sigs;
                if(Build.VERSION.SDK_INT>=28){
                    PackageInfo pi=pm.getPackageInfo(pkg,PackageManager.GET_SIGNING_CERTIFICATES);
                    sigs=pi.signingInfo==null?null:pi.signingInfo.getApkContentsSigners();
                }else{
                    @SuppressWarnings("deprecation") PackageInfo pi=pm.getPackageInfo(pkg,PackageManager.GET_SIGNATURES);
                    @SuppressWarnings("deprecation") Signature[] s=pi.signatures;sigs=s;
                }
                if(sigs==null||sigs.length!=1)return false;
                byte[] d=MessageDigest.getInstance("SHA-256").digest(sigs[0].toByteArray());
                StringBuilder hex=new StringBuilder();for(byte b:d)hex.append(String.format("%02x",b));
                return YANIS_CERT.contentEquals(hex);
            }
        }catch(Exception e){return false;}
        return false;
    }
    @Override public Cursor query(Uri u,String[] p,String s,String[] a,String o){return null;}
    @Override public String getType(Uri u){return null;}
    @Override public Uri insert(Uri u,ContentValues v){return null;}
    @Override public int delete(Uri u,String s,String[] a){return 0;}
    @Override public int update(Uri u,ContentValues v,String s,String[] a){return 0;}
}
