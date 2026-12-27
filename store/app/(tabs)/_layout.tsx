import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, config } from '../../src/theme';
import { useCart } from '../../src/context/CartContext';
import { renderHeaderTitle } from '../../src/components/headerTitle';

type Icon = React.ComponentProps<typeof Ionicons>['name'];
const icon = (name: Icon) => ({ color, size }: { color: unknown; size: number }) =>
  <Ionicons name={name} color={typeof color === 'string' ? color : colors.muted} size={size} />;

export default function TabsLayout() {
  const { count } = useCart();
  return (
    <Tabs
      screenOptions={{
        headerTitle: renderHeaderTitle,
        tabBarActiveTintColor: colors.chili,
        tabBarInactiveTintColor: colors.muted,
        headerStyle: { backgroundColor: colors.surface },
        headerTitleStyle: { color: colors.ink, fontWeight: '800' },
      }}
    >
      <Tabs.Screen name="index" options={{ title: config.brand, tabBarLabel: 'Home', tabBarIcon: icon('home-outline') }} />
      <Tabs.Screen name="shop" options={{ title: 'Shop', tabBarIcon: icon('storefront-outline') }} />
      <Tabs.Screen name="cart" options={{ title: 'Cart', tabBarIcon: icon('cart-outline'), tabBarBadge: count > 0 ? count : undefined }} />
      <Tabs.Screen name="account" options={{ title: 'Account', tabBarIcon: icon('person-outline') }} />
    </Tabs>
  );
}
