import { Tabs } from 'expo-router';
import React from 'react';
import { Platform, StyleSheet, View } from 'react-native';

import { HapticTab } from '@/components/HapticTab';
import { IconSymbol } from '@/components/ui/IconSymbol';
import TabBarBackground from '@/components/ui/TabBarBackground';

// Componente para abas desabilitadas
const DisabledTab = ({ children, ...props }: any) => {
  const handlePress = (e: any) => {
    // Previne qualquer ação e mostra feedback visual
    e.preventDefault();
    e.stopPropagation();
  };

  return (
    <View style={styles.disabledTabContainer}>
      {children}
    </View>
  );
};

// Componente para a aba principal
const MainTab = ({ children, ...props }: any) => {
  return (
    <View style={styles.mainTabContainer}>
      <View style={styles.mainTabBackground}>
        <HapticTab {...props} style={styles.mainTabButton}>
          {children}
        </HapticTab>
      </View>
    </View>
  );
};

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#ffffff',
        tabBarInactiveTintColor: '#94a3b8',
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarBackground: TabBarBackground,
        tabBarStyle: Platform.select({
          ios: {
            position: 'absolute',
            height: 90,
            backgroundColor: 'rgba(255, 255, 255, 0.95)',
            borderTopWidth: 1,
            borderTopColor: '#e2e8f0',
            shadowColor: '#2ea9e1',
            shadowOffset: { width: 0, height: -2 },
            shadowOpacity: 0.1,
            shadowRadius: 8,
            elevation: 8,
          },
          default: {
            height: 90,
            backgroundColor: '#ffffff',
            borderTopWidth: 1,
            borderTopColor: '#e2e8f0',
            elevation: 8,
          },
        }),
        tabBarItemStyle: {
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          paddingVertical: 6,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '500',
          marginTop: 2,
        },
      }}>
      <Tabs.Screen
        name="roleta"
        options={{
          title: 'Roleta',
          tabBarIcon: ({ color }) => (
            <IconSymbol size={24} name="circle.hexagonpath.fill" color={color} />
          ),
          tabBarButton: DisabledTab,
        }}
      />
      <Tabs.Screen
        name="index"
        options={{
          title: 'Máquinas',
          tabBarIcon: ({ color }) => (
            <IconSymbol size={28} name="washer.fill" color={color} />
          ),
          tabBarButton: MainTab,
        }}
      />
      <Tabs.Screen
        name="perfil"
        options={{
          title: 'Perfil',
          tabBarIcon: ({ color }) => (
            <IconSymbol size={24} name="person.fill" color={color} />
          ),
          tabBarButton: DisabledTab,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  disabledTabContainer: {
    opacity: 0.4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mainTabContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -15,
  },
  mainTabBackground: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#2ea9e1',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#2ea9e1',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    borderWidth: 2,
    borderColor: '#ffffff',
  },
  mainTabButton: {
    width: 80,
    height: 80,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
