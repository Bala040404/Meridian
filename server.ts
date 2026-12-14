import express from 'express';
import fs from 'fs';
import path from 'path';
import JSZip from 'jszip';
import {
  SOURCE_INCLUDE_DIRS,
  SOURCE_INCLUDE_ROOT_FILES,
  buildGitHubReadme,
  buildSourceGitIgnore,
  shouldSkipDistEntry,
  shouldSkipSourceEntry,
} from './src/utils/sourceExport';

const PORT = Number(process.env.PORT) || 3000;
const ROOT_DIR = process.cwd();
const DIST_DIR = path.join(ROOT_DIR, 'dist');

function addDirToZip(
  zipFolder: JSZip,
  fsDir: string,
  baseRelativeDir: string,
  shouldSkip: (relativePath: string, isDirectory: boolean) => boolean
) {
  const entries = fs.readdirSync(fsDir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(fsDir, entry.name);
    const relativePath = baseRelativeDir ? `${baseRelativeDir}/${entry.name}` : entry.name;

    if (entry.isDirectory()) {
      if (shouldSkip(relativePath, true)) continue;
      const sub = zipFolder.folder(entry.name);
      if (sub) {
        addDirToZip(sub, fullPath, relativePath, shouldSkip);
      }
    } else if (entry.isFile()) {
      if (shouldSkip(relativePath, false)) continue;
      zipFolder.file(entry.name, fs.readFileSync(fullPath));
    }
  }
}

async function ensureBuiltDist() {
  if (!fs.existsSync(path.join(DIST_DIR, 'index.html'))) {
    const { build } = await import('vite');
    await build();
  }
}

async function startServer() {
  const app = express();

  app.get('/api/android-kit.zip', async (_req, res) => {
    try {
      await ensureBuiltDist();

      const zip = new JSZip();
      const root = zip.folder('meridian-android-apk');
      if (!root) {
        res.status(500).send('Failed to create archive');
        return;
      }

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
            android: {
              backgroundColor: '#080D1F',
            },
          },
          null,
          2
        )
      );

      root.file(
        'BUILD_APK.md',
        `# Building the Meridian Android APK (100% Offline Bundle)

The \`www/\` folder in this archive already contains the complete compiled Meridian Geography Game (maps, flags, and quiz engine), so the resulting APK works completely offline on your phone.

## Prerequisites
- Node.js 18+
- Android SDK & JDK 17 (already installed if you use Flutter for Android)

## Build the APK from Command Line (No Android Studio Needed)
1. Extract this folder and open Git Bash / Terminal inside \`meridian-android-apk\`:
   \`\`\`bash
   export ANDROID_HOME="$LOCALAPPDATA/Android/Sdk"
   npm install
   npx cap add android
   npx cap sync android
   cd android && ./gradlew assembleDebug
   \`\`\`
2. Your installable offline APK will be at:
   \`android/app/build/outputs/apk/debug/app-debug.apk\`
`
      );

      const wwwFolder = root.folder('www');
      if (wwwFolder) {
        addDirToZip(wwwFolder, DIST_DIR, '', shouldSkipDistEntry);
      }

      const buffer = await zip.generateAsync({
        type: 'nodebuffer',
        platform: 'DOS',
        compression: 'DEFLATE',
        compressionOptions: { level: 6 },
      });
      res.setHeader('Cache-Control', 'no-store');
      res.setHeader('Content-Type', 'application/zip');
      res.setHeader(
        'Content-Disposition',
        'attachment; filename="meridian-android-apk-kit.zip"'
      );
      res.send(buffer);
    } catch (error) {
      console.error('Failed to build Android APK kit:', error);
      res.status(500).json({ error: 'Failed to generate Android APK kit' });
    }
  });

  app.get('/api/source-code.zip', async (_req, res) => {
    try {
      const zip = new JSZip();
      const root = zip.folder('meridian');
      if (!root) {
        res.status(500).send('Failed to create source archive');
        return;
      }

      for (const fileName of SOURCE_INCLUDE_ROOT_FILES) {
        const fullPath = path.join(ROOT_DIR, fileName);
        if (!fs.existsSync(fullPath)) continue;

        if (fileName === '.gitignore') {
          const raw = fs.readFileSync(fullPath, 'utf-8');
          root.file('.gitignore', buildSourceGitIgnore(raw));
        } else {
          root.file(fileName, fs.readFileSync(fullPath));
        }
      }

      root.file('README.md', buildGitHubReadme());

      for (const dirName of SOURCE_INCLUDE_DIRS) {
        const fullDir = path.join(ROOT_DIR, dirName);
        if (!fs.existsSync(fullDir)) continue;
        const folder = root.folder(dirName);
        if (folder) {
          addDirToZip(folder, fullDir, dirName, shouldSkipSourceEntry);
        }
      }

      const buffer = await zip.generateAsync({
        type: 'nodebuffer',
        platform: 'DOS',
        compression: 'DEFLATE',
        compressionOptions: { level: 6 },
      });
      res.setHeader('Cache-Control', 'no-store');
      res.setHeader('Content-Type', 'application/zip');
      res.setHeader(
        'Content-Disposition',
        'attachment; filename="meridian-source-code.zip"'
      );
      res.send(buffer);
    } catch (error) {
      console.error('Failed to build source code archive:', error);
      res.status(500).json({ error: 'Failed to generate source code archive' });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(DIST_DIR));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(DIST_DIR, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Meridian server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
