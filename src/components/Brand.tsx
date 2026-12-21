import React from 'react';
import { Image, StyleSheet, View, ViewStyle } from 'react-native';
import { colors, radius } from '@/src/constants/theme';
import logoImage from '../../assets/images/logo.png';
import headerImage from '../../assets/images/header.jpg';

const LOGO = logoImage;
const HEADER = headerImage;

export function BrandLogo({ size = 40, style }: { size?: number; style?: ViewStyle }) {
  return (
    <View style={[styles.logoWrap, { width: size, height: size, borderRadius: size * 0.28 }, style]}>
      <Image source={LOGO} style={{ width: size, height: size, borderRadius: size * 0.28 }} resizeMode="cover" />
    </View>
  );
}

export function BrandBanner({ width, style }: { width?: number; style?: ViewStyle }) {
  return (
    <View style={[styles.bannerWrap, width ? { width } : null, style]}>
      <Image
        source={HEADER}
        style={styles.banner}
        resizeMode="cover"
        accessibilityLabel="CardEdge 10 header"
      />
    </View>
  );
}
const styles = StyleSheet.create({
  logoWrap: {
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.bgElevated,
  },
  bannerWrap: {
    alignSelf: 'stretch',
    width: '100%',
    aspectRatio: 1493 / 640,
    borderRadius: radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.bgElevated,
  },
  banner: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
});
