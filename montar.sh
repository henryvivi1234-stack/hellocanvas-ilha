#!/bin/bash
# Monta o app sem projeto do Xcode. Uso: montar.sh iphoneos|iphonesimulator pasta-de-saida
set -euo pipefail
sdk=$1; out=$2; app="$out/HelloCanvas.app"
rm -rf "$app"; mkdir -p "$app"
if [ "$sdk" = iphoneos ]; then alvo=arm64-apple-ios15.0; nome=iPhoneOS; else alvo="$(uname -m)-apple-ios15.0-simulator"; nome=iPhoneSimulator; fi
xcrun -sdk "$sdk" swiftc -O -swift-version 5 -parse-as-library -target "$alvo" -module-name HelloCanvas App/*.swift -o "$app/HelloCanvas"
cp App/Info.plist App/ponte.js App/movel.js App/marca.png "$app/"
cp -R App/estilos "$app/"
xcrun actool App/Icone.xcassets --compile "$app" --platform "$sdk" --minimum-deployment-target 15.0 --target-device iphone --target-device ipad --app-icon AppIcon --output-partial-info-plist "$out/icone.plist" >/dev/null
pb=/usr/libexec/PlistBuddy
$pb -c "Merge $out/icone.plist" "$app/Info.plist"
$pb -c "Add :CFBundleSupportedPlatforms array" -c "Add :CFBundleSupportedPlatforms:0 string $nome" -c "Add :DTPlatformName string $sdk" -c "Add :DTPlatformVersion string $(xcrun -sdk "$sdk" --show-sdk-version)" "$app/Info.plist"
$pb -c "Set :CFBundleVersion ${GITHUB_RUN_NUMBER:-1}" "$app/Info.plist"
if [ "$sdk" = iphonesimulator ]; then $pb -c "Add :NSAppTransportSecurity:NSAllowsLocalNetworking bool true" "$app/Info.plist"; fi
# Versao experimental: outro nome e identificador, para ficar ao lado da normal.
if [ -n "${HC_NOME:-}" ]; then $pb -c "Set :CFBundleIdentifier $HC_ID" -c "Set :CFBundleDisplayName $HC_NOME" -c "Set :BGTaskSchedulerPermittedIdentifiers:0 $HC_ID.gerar.*" "$app/Info.plist"; fi
plutil -convert binary1 "$app/Info.plist"
printf 'APPL????' > "$app/PkgInfo"
codesign --force --sign - "$app"
