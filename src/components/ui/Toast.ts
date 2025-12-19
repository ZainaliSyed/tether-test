import { Alert } from 'react-native';

export function toast(title: string, message?: string) {
  Alert.alert(title, message);
}

