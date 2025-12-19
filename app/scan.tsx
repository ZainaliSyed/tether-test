import { useCallback, useMemo, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { CameraView, useCameraPermissions, type BarcodeScanningResult } from 'expo-camera';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { PrimaryButton } from '@/components/ui/primary-button';

function normalizeAddress(payload: string): string {
  const raw = payload.trim();
  // Basic support for EVM URI forms like "ethereum:0xabc..."
  const match = raw.match(/^ethereum:([^?]+)/i);
  if (match?.[1]) return match[1];
  return raw;
}

export default function ScanScreen() {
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
      router.replace({ pathname: '/send', params: { to } });
    },
    [scanned]
  );

  if (!permission) {
    return (
      <ThemedView style={styles.container}>
        <ThemedText>Requesting camera permission…</ThemedText>
      </ThemedView>
    );
  }

  if (!hasPermission) {
    return (
      <ThemedView style={styles.container}>
        <ThemedText type="title">Camera access</ThemedText>
        <ThemedText style={{ opacity: 0.85 }}>
          Allow camera access to scan QR codes.
        </ThemedText>
        <View style={{ height: 12 }} />
        <PrimaryButton
          title="Grant permission"
          onPress={async () => {
            const res = await requestPermission();
            if (!res.granted) Alert.alert('Permission denied', 'Camera permission is required to scan QR codes.');
          }}
        />
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <View style={styles.cameraWrap}>
        <CameraView
          style={StyleSheet.absoluteFill}
          onBarcodeScanned={onScanned}
          barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
        />
        <View style={styles.overlay}>
          <ThemedText type="defaultSemiBold" style={{ color: '#fff' }}>
            Scan a QR code
          </ThemedText>
          <ThemedText style={{ color: 'rgba(255,255,255,0.85)' }}>
            Point your camera at the address QR.
          </ThemedText>
        </View>
      </View>

      <PrimaryButton title={scanned ? 'Scanned' : 'Cancel'} onPress={() => router.back()} />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, gap: 12 },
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

