import type JSZip from 'jszip';

export function buildGitHubActionsWorkflow(appName: string): string {
  return `name: Build ${appName} Debug APK

on:
  push:
    branches: ["main", "master"]
  pull_request:
    branches: ["main", "master"]
  workflow_dispatch:

jobs:
  build:
    runs-on: ubuntu-latest

    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Set up JDK 17
        uses: actions/setup-java@v4
        with:
          distribution: "temurin"
          java-version: "17"
          cache: "gradle"

      - name: Make gradlew executable
        run: chmod +x gradlew

      - name: Build Debug APK
        run: ./gradlew assembleDebug --no-daemon

      - name: Upload Debug APK
        uses: actions/upload-artifact@v4
        with:
          name: ${appName}-debug-apk
          path: app/build/outputs/apk/debug/app-debug.apk
          if-no-files-found: error
`;
}

/**
 * Adds the authentic Gradle 8.9 Wrapper files (compatible with AGP 8.7.3)
 * and a ready-to-run GitHub Actions workflow to the exported Android project ZIP.
 */
export async function addGradleWrapperToZip(
  rootFolder: JSZip,
  appName: string
): Promise<void> {
  const [gradlewRes, gradlewBatRes, propsRes, jarRes] = await Promise.all([
    fetch('/src/assets/gradle/gradlew'),
    fetch('/src/assets/gradle/gradlew.bat'),
    fetch('/src/assets/gradle/gradle-wrapper.properties'),
    fetch('/src/assets/gradle/gradle-wrapper.jar'),
  ]);

  if (!gradlewRes.ok || !gradlewBatRes.ok || !propsRes.ok || !jarRes.ok) {
    throw new Error('Gradle Wrapper फ़ाइलें लोड नहीं हो सकीं।');
  }

  const [gradlewText, gradlewBatBuf, propsText, jarBuf] = await Promise.all([
    gradlewRes.text(),
    gradlewBatRes.arrayBuffer(),
    propsRes.text(),
    jarRes.arrayBuffer(),
  ]);

  // Ensure POSIX LF line endings and executable permission bit (0755) for gradlew
  rootFolder.file('gradlew', gradlewText.replace(/\r\n/g, '\n'), {
    unixPermissions: '755',
  });
  rootFolder.file('gradlew.bat', gradlewBatBuf);
  rootFolder.file('gradle/wrapper/gradle-wrapper.properties', propsText);
  rootFolder.file('gradle/wrapper/gradle-wrapper.jar', jarBuf);
  rootFolder.file('.github/workflows/build-apk.yml', buildGitHubActionsWorkflow(appName));
}
