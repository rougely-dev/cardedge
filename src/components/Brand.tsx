import React from 'react';
import { Image, StyleSheet, View, ViewStyle } from 'react-native';
import { colors, radius } from '@/src/constants/theme';
import logoImage from '../../assets/images/logo.png';
import monogramImage from '../../assets/images/monogram.png';
import headerImage from '../../assets/images/header.jpg';

const LOGO = logoImage;
const MONOGRAM = monogramImage;
const HEADER = headerImage;

/**
 * Below this size the full Card Edge card artwork is unreadable, so the
 * compact CE monogram is used instead.
 */
const MONOGRAM_MAX_SIZE = 64;

export function BrandLogo({ size = 40, style }: { size?: number; style?: ViewStyle }) {
  const useMonogram = size <= MONOGRAM_MAX_SIZE;
  const borderRadius = size * 0.28;
  return (
    <View style={[styles.logoWrap, { width: size, height: size, borderRadius }, style]}>
      <Image
        source={useMonogram ? MONOGRAM : LOGO}
        style={{ width: size, height: size, borderRadius }}
        resizeMode={useMonogram ? 'contain' : 'cover'}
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
