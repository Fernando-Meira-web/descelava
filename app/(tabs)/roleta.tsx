import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import Header from '../../app/header';

export default function RoletaScreen() {
  return (
    <View style={styles.safeArea}>
      <Header useCustomLogo={true} />
      <View style={styles.container}>
        <ThemedView style={styles.content}>
          <ThemedText style={styles.title}>Roleta</ThemedText>
          <ThemedText style={styles.subtitle}>Página em desenvolvimento</ThemedText>
          <ThemedText style={styles.description}>
            Esta funcionalidade será lançada em breve. Aguarde as próximas atualizações!
          </ThemedText>
        </ThemedView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  subtitle: {
    fontSize: 18,
    marginBottom: 12,
    opacity: 0.8,
  },
  description: {
    fontSize: 16,
    textAlign: 'center',
    opacity: 0.6,
    lineHeight: 24,
  },
}); 