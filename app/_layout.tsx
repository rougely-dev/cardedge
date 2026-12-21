import React, { useEffect } from 'react';
import { Redirect, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFrameworkReady } from '@/hooks/useFrameworkReady';
import DeviceScanHost from '@/src/lib/adapters/device/DeviceScanHost';
import { hydrateStore, persistStore, useAppStore } from '@/src/store/useAppStore';

export default function RootLayout() {
  useFrameworkReady();
  const onboarded = useAppStore((s) => s.onboarded);

  useEffect(() => {
    hydrateStore();
    return useAppStore.subscribe(() => persistStore());
  }, []);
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
      <DeviceScanHost />
      <StatusBar style="light" />
    </>
  );
}
