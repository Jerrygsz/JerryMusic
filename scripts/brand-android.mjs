import fs from "node:fs";
import path from "node:path";

const res = path.join("android", "app", "src", "main", "res");
const ensure = dir => fs.mkdirSync(path.join(res, dir), { recursive: true });
const write = (dir, name, content) => {
  ensure(dir);
  fs.writeFileSync(path.join(res, dir, name), content.trim() + "\n", "utf8");
};

const launcher = `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp" android:height="108dp" android:viewportWidth="108" android:viewportHeight="108">
    <path android:fillColor="#101114" android:pathData="M0,0h108v108h-108z"/>
    <path android:fillColor="#D5F36A" android:pathData="M25,25h58a12,12 0,0 1,12 12v34a12,12 0,0 1,-12 12h-58a12,12 0,0 1,-12 -12v-34a12,12 0,0 1,12 -12z"/>
    <path android:fillColor="#171912" android:pathData="M63,34h8v34c0,11 -7,18 -19,18 -9,0 -16,-5 -18,-13l8,-3c2,5 5,8 10,8 7,0 11,-4 11,-11z"/>
    <path android:fillColor="#171912" android:pathData="M75,37h5v5h-5z"/>
</vector>`;

const splashIcon = `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp" android:height="108dp" android:viewportWidth="108" android:viewportHeight="108">
    <path android:fillColor="#101114" android:pathData="M0,0h108v108h-108z"/>
    <path android:fillColor="#D5F36A" android:pathData="M54,13a41,41 0,1 0,0 82a41,41 0,1 0,0 -82"/>
    <path android:fillColor="#101114" android:pathData="M54,24a30,30 0,1 0,0 60a30,30 0,1 0,0 -60"/>
    <path android:strokeColor="#D5F36A" android:strokeWidth="2.5" android:fillColor="@android:color/transparent" android:pathData="M54,31a23,23 0,1 0,0 46a23,23 0,1 0,0 -46"/>
    <path android:fillColor="#D5F36A" android:pathData="M61,34h7v29c0,10 -6,16 -17,16 -8,0 -13,-4 -15,-11l7,-3c1,4 4,7 8,7 6,0 10,-4 10,-10z"/>
    <path android:fillColor="#D5F36A" android:pathData="M74,45h4v18h-4zM82,40h4v28h-4z"/>
</vector>`;

const launchBackground = `<?xml version="1.0" encoding="utf-8"?>
<layer-list xmlns:android="http://schemas.android.com/apk/res/android">
    <item><shape android:shape="rectangle"><solid android:color="#101114"/></shape></item>
    <item android:gravity="center" android:width="132dp" android:height="132dp" android:drawable="@drawable/jm_splash_icon"/>
</layer-list>`;

write("drawable", "jm_launcher_icon.xml", launcher);
write("drawable", "jm_splash_icon.xml", splashIcon);
write("drawable", "jm_launch_background.xml", launchBackground);

const manifestPath = path.join("android", "app", "src", "main", "AndroidManifest.xml");
let manifest = fs.readFileSync(manifestPath, "utf8");
manifest = manifest.replace(/android:icon="@[^"]+"/, 'android:icon="@drawable/jm_launcher_icon"');
manifest = manifest.replace(/android:roundIcon="@[^"]+"/, 'android:roundIcon="@drawable/jm_launcher_icon"');
fs.writeFileSync(manifestPath, manifest, "utf8");

const valuesDir = path.join(res, "values");
fs.mkdirSync(valuesDir, { recursive: true });
const stylesPath = path.join(valuesDir, "styles.xml");
let styles = fs.existsSync(stylesPath) ? fs.readFileSync(stylesPath, "utf8") : `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="AppTheme.NoActionBar" parent="Theme.AppCompat.DayNight.NoActionBar">
        <item name="windowActionBar">false</item>
        <item name="windowNoTitle">true</item>
    </style>
</resources>`;

// Capacitor 7 launches MainActivity with AppTheme.NoActionBarLaunch,
// NOT AppTheme.NoActionBar. The latter is only the post-splash app theme.
const launchTheme = `    <style name="AppTheme.NoActionBarLaunch" parent="Theme.SplashScreen">
        <item name="windowSplashScreenBackground">#101114</item>
        <item name="windowSplashScreenAnimatedIcon">@drawable/jm_splash_icon</item>
        <item name="windowSplashScreenIconBackgroundColor">#101114</item>
        <item name="windowSplashScreenAnimationDuration">420</item>
        <item name="postSplashScreenTheme">@style/AppTheme.NoActionBar</item>
        <item name="android:windowBackground">@drawable/jm_launch_background</item>
        <item name="android:statusBarColor">#101114</item>
        <item name="android:navigationBarColor">#101114</item>
        <item name="android:windowLightStatusBar">false</item>
    </style>`;

// Strip splash-only attributes accidentally added to the normal app theme by the earlier script.
styles = styles.split("\n").filter(line =>
  !line.includes("windowSplashScreen") && !line.includes("postSplashScreenTheme")
).join("\n");

const launchStyleStart = styles.indexOf('<style name="AppTheme.NoActionBarLaunch"');
if (launchStyleStart >= 0) {
  const launchStyleEnd = styles.indexOf("</style>", launchStyleStart);
  if (launchStyleEnd < 0) throw new Error("AppTheme.NoActionBarLaunch style is not closed");
  styles = styles.slice(0, launchStyleStart) + launchTheme + styles.slice(launchStyleEnd + "</style>".length);
} else {
  styles = styles.replace("</resources>", launchTheme + "\n</resources>");
}
fs.writeFileSync(stylesPath, styles, "utf8");

console.log("Applied JerryMusic dark/lime launcher icon and native splash screen.");
