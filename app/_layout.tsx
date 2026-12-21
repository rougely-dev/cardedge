import React from 'react';
import { Redirect, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFrameworkReady } from '@/hooks/useFrameworkReady';
import { useAppStore } from '@/src/store/useAppStore';

export default function RootLayout() {
  useFrameworkReady();
  const onboarded = useAppStore((s) => s.onboarded);

  return (
    <>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="listing/[id]" options={{ headerShown: false }} />
        <Stack.Screen name="filters" options={{ headerShown: false, presentation: 'modal' }} />
        <Stack.Screen name="onboarding" options={{ headerShown: false }} />
        <Stack.Screen name="+not-found" />
      </Stack>
      {onboarded ? null : <Redirect href="/onboarding" />}
      <StatusBar style="light" />
    </>
  );
}
