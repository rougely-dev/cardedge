import React from 'react';
import { Image, StyleSheet, View, ViewStyle } from 'react-native';
import { colors, radius } from '@/src/constants/theme';
import monogramImage from '../../assets/images/monogram.png';
import headerImage from '../../assets/images/header.jpg';

const MONOGRAM = monogramImage;
const HEADER = headerImage;

export function BrandLogo({ size = 40, style }: { size?: number; style?: ViewStyle }) {
  return (
    <View style={[styles.logoWrap, { width: size, height: size }, style]}>
      <Image
        source={MONOGRAM}
        style={{ width: size, height: size }}
        resizeMode="contain"
        accessibilityLabel="Card Edge logo"
      />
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
        accessibilityLabel="Card Edge header"
      />
    </View>
  );
}
const styles = StyleSheet.create({
  logoWrap: {
    alignItems: 'center',
    justifyContent: 'center',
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
