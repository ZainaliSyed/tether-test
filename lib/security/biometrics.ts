import * as LocalAuthentication from 'expo-local-authentication';

export async function isBiometricsSupported(): Promise<boolean> {
  const hasHardware = await LocalAuthentication.hasHardwareAsync();
  const isEnrolled = await LocalAuthentication.isEnrolledAsync();
  return hasHardware && isEnrolled;
}

export async function authenticateBiometric(promptMessage = 'Unlock wallet'): Promise<boolean> {
  const res = await LocalAuthentication.authenticateAsync({
    promptMessage,
    cancelLabel: 'Cancel',
    disableDeviceFallback: true,
  });
  return res.success;
}

