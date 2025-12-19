import { useCallback, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { CameraView, useCameraPermissions, type BarcodeScanningResult } from 'expo-camera';

import { Button } from '@/components/ui/Button';
import { useThemeColor } from '@/hooks/use-theme-color';

function normalizeAddress(payload: string): string {
  const raw = payload.trim();
  const match = raw.match(/^ethereum:([^?]+)/i);
  return match?.[1] ? match[1] : raw;
}

export default function ScannerScreen() {
  const text = useThemeColor({}, 'text');
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);

  const hasPermission = useMemo(() => permission?.granted === true, [permission?.granted]);

  const onScanned = useCallback(
    (res: BarcodeScanningResult) => {
      if (scanned) return;
      const data = res.data?.toString?.() ?? '';
      if (!data) return;
      setScanned(true);
      const to = normalizeAddress(data);
      router.replace({ pathname: '/(protected)/send', params: { to } });
    },
    [scanned]
  );

  if (!permission) {
    return (
      <View style={styles.container}>
        <Text style={{ color: text }}>Requesting camera permission…</Text>
      </View>
    );
  }

  if (!hasPermission) {
    return (
      <View style={styles.container}>
        <Text style={[styles.title, { color: text }]}>Camera access</Text>
        <Text style={{ color: text, opacity: 0.8 }}>Allow camera access to scan QR codes.</Text>
        <View style={{ height: 12 }} />
        <Button
          title="Grant permission"
          onPress={async () => {
            await requestPermission();
          }}
        />
        <View style={{ height: 10 }} />
        <Button title="Cancel" variant="secondary" onPress={() => router.back()} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.cameraWrap}>
        <CameraView
          style={StyleSheet.absoluteFill}
          onBarcodeScanned={onScanned}
          barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
        />
        <View style={styles.overlay}>
          <Text style={{ color: '#fff', fontWeight: '700' }}>Scan a QR code</Text>
          <Text style={{ color: 'rgba(255,255,255,0.85)' }}>Point your camera at the address.</Text>
        </View>
      </View>
      <Button title="Cancel" variant="secondary" onPress={() => router.back()} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, gap: 12 },
  title: { fontSize: 28, fontWeight: '800' },
  cameraWrap: {
    flex: 1,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#000',
  },
  overlay: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 12,
    padding: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(0,0,0,0.45)',
    gap: 4,
  },
});

