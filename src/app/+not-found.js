import { router } from 'expo-router';
import EmptyState from '../components/EmptyState';
import Screen from '../components/Screen';

export default function NotFoundScreen() {
  return (
    <Screen back title="Not found">
      <EmptyState icon="help-circle-outline" title="Page not found" actionTitle="Go home" onAction={() => router.replace('/')} />
    </Screen>
  );
}
