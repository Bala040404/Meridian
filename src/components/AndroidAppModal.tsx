/*
 * Meridian — Geography Game & Study Atlas
 * Copyright (C) 2026 Balakumar
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program. If not, see <https://www.gnu.org/licenses/>.
 */
import React, { useState } from 'react';
import { Check, Code2, Download, FileArchive, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { downloadAndroidApkKit, downloadSourceCodeZip } from '../utils/androidKit';

interface AndroidAppModalProps {
  open: boolean;
  onClose: () => void;
}

export const AndroidAppModal: React.FC<AndroidAppModalProps> = ({ open, onClose }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [downloading, setDownloading] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [downloadingSource, setDownloadingSource] = useState(false);
  const [downloadedSource, setDownloadedSource] = useState(false);
  const [sourceError, setSourceError] = useState(false);

  if (!open) return null;

  const handleDownloadKit = async () => {
    setDownloading(true);
    try {
      await downloadAndroidApkKit(window.location.origin);
      setDownloaded(true);
    } finally {
      setDownloading(false);
    }
  };

  const handleDownloadSource = async () => {
    setDownloadingSource(true);
    setSourceError(false);
    try {
      const ok = await downloadSourceCodeZip();
      if (ok) {
        setDownloadedSource(true);
      } else {
        setSourceError(true);
      }
    } finally {
      setDownloadingSource(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#040714]/80 p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="android-modal-title"
    >
      <div className="w-full sm:max-w-lg max-h-[88vh] overflow-y-auto rounded-t-3xl sm:rounded-2xl bg-[#101833] border border-blue-200/15 p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500/25 to-pink-500/25 border border-pink-400/30 flex items-center justify-center text-pink-300 shrink-0">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <h2 id="android-modal-title" className="text-lg font-semibold text-slate-50">
                Get Meridian on Android &amp; GitHub
              </h2>
              <p className="text-xs text-blue-200/65">
                Offline PWA, Android APK kit, and full TypeScript source repository
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-blue-200/70 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
            aria-label="Close Android app modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          {/* Option 1: Direct Install on Android */}
          <div className="rounded-xl bg-[#0B1228] border border-blue-200/10 p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-slate-100">
                  1. Instant Android Install (No Store Needed)
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-blue-200/70">
                  {isInstalled
                    ? 'Meridian is already installed on your device.'
                    : isIOS
                      ? 'In Safari, tap Share then "Add to Home Screen" for full-screen offline play.'
                      : 'Install directly to your Android home screen with offline maps & flags.'}
                </p>
              </div>
              {isInstallable && !isInstalled && (
                <button
                  type="button"
                  onClick={install}
                  className="px-4 py-2.5 rounded-xl bg-pink-500 hover:bg-pink-400 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[44px] cursor-pointer flex items-center gap-1.5"
                >
                  <Download className="w-4 h-4" />
                  Install App
                </button>
              )}
            </div>
            {!isInstallable && !isInstalled && !isIOS && (
              <p className="mt-2.5 text-xs text-blue-300/80">
                On Android Chrome: open the browser menu (⋮) and tap <strong className="text-pink-300 font-medium">Install app</strong> or <strong className="text-pink-300 font-medium">Add to Home screen</strong>.
              </p>
            )}
          </div>

          {/* Option 2: Downloadable APK Build Kit */}
          <div className="rounded-xl bg-[#0B1228] border border-blue-200/10 p-4">
            <h3 className="text-sm font-semibold text-slate-100">
              2. Download Offline Android APK Project Kit (.zip)
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-blue-200/70">
              Downloads a self-contained Capacitor project with all maps, flags, and game files bundled offline inside <code className="font-mono text-pink-300">www/</code>—compile into <code className="font-mono text-pink-300">app-debug.apk</code> from the command line using Gradle (works with Flutter&apos;s Android SDK, no Android Studio needed).
            </p>
            <button
              type="button"
              onClick={handleDownloadKit}
              disabled={downloading}
              className="mt-3 w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-blue-500/20 hover:bg-blue-500/30 border border-blue-400/30 text-blue-100 text-sm font-medium transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {downloaded ? (
                <>
                  <Check className="w-4 h-4 text-pink-300" />
                  Downloaded meridian-android-apk-kit.zip
                </>
              ) : (
                <>
                  <FileArchive className="w-4 h-4 text-pink-300" />
                  {downloading ? 'Preparing Android Kit…' : 'Download Android APK Kit (.zip)'}
                </>
              )}
            </button>
          </div>

          {/* Option 3: Full Source Code for GitHub */}
          <div className="rounded-xl bg-[#0B1228] border border-blue-200/10 p-4">
            <h3 className="text-sm font-semibold text-slate-100">
              3. Download Full Source Code for GitHub (.zip)
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-blue-200/70">
              Downloads the complete React + TypeScript codebase (<code className="font-mono text-pink-300">src/</code>, <code className="font-mono text-pink-300">public/</code>, <code className="font-mono text-pink-300">server.ts</code>, <code className="font-mono text-pink-300">README.md</code>, and <code className="font-mono text-pink-300">.gitignore</code>) ready to extract and push to your GitHub repository.
            </p>
            <button
              type="button"
              onClick={handleDownloadSource}
              disabled={downloadingSource}
              className="mt-3 w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-pink-500/15 hover:bg-pink-500/25 border border-pink-400/35 text-pink-100 text-sm font-medium transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {downloadedSource ? (
                <>
                  <Check className="w-4 h-4 text-pink-300" />
                  Downloaded meridian-source-code.zip
                </>
              ) : (
                <>
                  <Code2 className="w-4 h-4 text-pink-300" />
                  {downloadingSource ? 'Packing Source Code…' : 'Download GitHub Source Code (.zip)'}
                </>
              )}
            </button>
            {sourceError && (
              <p className="mt-2 text-xs text-pink-300">
                Could not download the source archive. Please make sure the app server is running.
              </p>
            )}
          </div>
        </div>

        {/* Open Source & Copyright-Free Provenance */}
        <p className="mt-5 pt-4 border-t border-blue-200/10 text-[11px] leading-relaxed text-blue-200/55">
          Code licensed under GNU GPL-3.0 · World maps from Natural Earth (Public Domain) · India & Tamil Nadu boundaries via DataMeet / Indian Shapefiles (MIT) · Projection by d3-geo (BSD-3-Clause) · Flags via flag-icons (MIT).
        </p>
      </div>
    </div>
  );
};
