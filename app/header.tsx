import React from 'react';
import { Image, StatusBar, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface HeaderProps {
  logo?: string;
  logoImage?: any;
  useCustomLogo?: boolean;
}

export default function Header({ logo = "Logo", logoImage, useCustomLogo = false }: HeaderProps) {
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="dark-content" />
      
      {/* Header Content */}
      <View style={styles.headerContent}>
        {useCustomLogo ? (
          <Image 
            source={require('../assets/images/desce_lava_logo.png')} 
            style={styles.logoImage}
            resizeMode="contain"
          />
        ) : logoImage ? (
          <Image 
            source={logoImage} 
            style={styles.logoImage}
            resizeMode="contain"
          />
        ) : (
          <Text style={styles.logo}>
            {logo}
          </Text>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    borderBottomWidth: 0.5,
    borderBottomColor: '#DBDBDB',
    backgroundColor: '#ffffff',
    padding: 0,
    margin: 0,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 0,
    paddingVertical: 8,
    paddingBottom: 20,
    minHeight: 0,
    margin: 0,
    height: 80,
  },
  logo: {
    fontSize: 20,
    fontWeight: '600',
    fontFamily: 'System',
    color: '#000000',
  },
  logoImage: {
    height: 80,
    width: 300,
  },
});
