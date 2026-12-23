javac -encoding UTF-8 -source 8 -target 8 -classpath android-35/android.jar -d classes MainActivity.java
jar cf classes.jar -C classes .
java -cp android-15/lib/d8.jar com.android.tools.r8.D8 --min-api 26 --lib android-35/android.jar --output dex classes.jar
./android-15/aapt2.exe compile --dir res -o resources.zip
./android-15/aapt2.exe link -I android-35/android.jar --manifest AndroidManifest.xml -A assets -o raw.apk resources.zip
jar uf raw.apk -C dex classes.dex
./android-15/zipalign.exe -f 4 raw.apk aligned.apk
