import JSZip from 'jszip';

function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export async function downloadAndroidApkKit(appUrl: string): Promise<void> {
  try {
    const response = await fetch(`/api/android-kit.zip?t=${Date.now()}`, {
      cache: 'no-store',
      credentials: 'include',
    });
    if (response.ok) {
      const arrayBuffer = await response.arrayBuffer();
      const bytes = new Uint8Array(arrayBuffer);
      // Verify ZIP magic header ('PK') so an HTML proxy/auth page is never saved as .zip
      if (bytes.length > 4 && bytes[0] === 0x50 && bytes[1] === 0x4b) {
        triggerBlobDownload(
          new Blob([arrayBuffer], { type: 'application/zip' }),
          'meridian-android-apk-kit.zip'
        );
        return;
      }
    }
  } catch {
    // Fall back to in-browser ZIP assembly
  }

  const zip = new JSZip();
  const root = zip.folder('meridian-android-apk');
  if (!root) return;

  root.file(
    'package.json',
    JSON.stringify(
      {
        name: 'meridian-android-apk',
        version: '1.0.0',
        private: true,
        scripts: {
          sync: 'npx cap sync android',
          'build:apk': 'cd android && ./gradlew assembleDebug',
        },
        dependencies: {
          '@capacitor/android': '^6.1.2',
          '@capacitor/core': '^6.1.2',
        },
        devDependencies: {
          '@capacitor/cli': '^6.1.2',
        },
      },
      null,
      2
    )
  );

  root.file(
    'capacitor.config.json',
    JSON.stringify(
      {
        appId: 'app.meridian.geography',
        appName: 'Meridian',
        webDir: 'www',
        server: {
          url: appUrl,
          cleartext: false,
        },
        android: {
          backgroundColor: '#080D1F',
        },
      },
      null,
      2
    )
  );

  root.file(
    'www/index.html',
    `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Meridian</title>
  </head>
  <body style="background:#080D1F;color:#F8FAFC;font-family:sans-serif;display:grid;place-items:center;min-height:100vh;margin:0;">
    <p>Loading Meridian Geography Game…</p>
  </body>
</html>
`
  );

  const blob = await zip.generateAsync({
    type: 'blob',
    platform: 'DOS',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 },
  });
  triggerBlobDownload(blob, 'meridian-android-apk-kit.zip');
}

export async function downloadSourceCodeZip(): Promise<boolean> {
  try {
    const response = await fetch(`/api/source-code.zip?t=${Date.now()}`, {
      cache: 'no-store',
      credentials: 'include',
    });
    if (!response.ok) return false;

    const arrayBuffer = await response.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);
    if (bytes.length > 4 && bytes[0] === 0x50 && bytes[1] === 0x4b) {
      triggerBlobDownload(
        new Blob([arrayBuffer], { type: 'application/zip' }),
        'meridian-source-code.zip'
      );
      return true;
    }
    return false;
  } catch {
    return false;
  }
}
