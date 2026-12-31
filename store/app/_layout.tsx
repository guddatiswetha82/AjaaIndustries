import { Stack } from 'expo-router';
import { CartProvider } from '../src/context/CartContext';
import { CatalogProvider } from '../src/data/CatalogContext';
import { colors } from '../src/theme';
import { renderHeaderTitle } from '../src/components/headerTitle';

export default function RootLayout() {
  return (
    <CatalogProvider>
    <CartProvider>
      <Stack
        screenOptions={{
          headerTitle: renderHeaderTitle,
          headerTintColor: colors.ink,
          headerStyle: { backgroundColor: colors.surface },
          contentStyle: { backgroundColor: colors.bg },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="product/[id]" options={{ title: '' }} />
        <Stack.Screen name="importers" options={{ title: 'For Importers' }} />
        <Stack.Screen name="wholesale" options={{ title: 'Wholesale & Export' }} />
      </Stack>
    </CartProvider>
    </CatalogProvider>
  );
}
