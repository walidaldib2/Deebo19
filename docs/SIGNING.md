# ELARABY signing key

Create the key on your own device. Never send the file or its passwords in a chat, and never add them to Git (the repository is public).

1. On a computer with Java (or Termux on Android after `pkg install openjdk-17`):

       keytool -genkeypair -v -keystore elaraby.jks -storetype PKCS12 -alias elaraby -keyalg RSA -keysize 4096 -validity 10000

2. `base64 -w0 elaraby.jks > elaraby.base64.txt`
3. GitHub → Settings → Secrets and variables → Actions → New repository secret, four times:

   | Secret | Value |
   |---|---|
   | DEEB_UPLOAD_KEYSTORE_BASE64 | content of elaraby.base64.txt |
   | DEEB_UPLOAD_STORE_PASSWORD | the password you typed |
   | DEEB_UPLOAD_KEY_ALIAS | elaraby |
   | DEEB_UPLOAD_KEY_PASSWORD | the same password |

4. Keep `elaraby.jks` and the password in two safe places. Without them the app cannot be updated.
5. Before installing the first signed build, export a backup from the app: the old app must be uninstalled once, which erases its data.

A key that was ever shared in a chat must not be used.
