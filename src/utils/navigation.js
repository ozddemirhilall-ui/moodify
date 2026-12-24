import { router } from 'expo-router';

// Geri gidilecek sayfa yoksa (ör. web'de doğrudan link) ana sayfaya döner
export function goBack() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}
