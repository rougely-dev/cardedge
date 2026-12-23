import React, { useState } from 'react';
import { Image, StyleSheet, View, ViewStyle } from 'react-native';
import { colors } from '@/src/constants/theme';
import slabHeader from '../../assets/images/slab-header.png';
import slabLeft from '../../assets/images/slab-left.png';
import slabRight from '../../assets/images/slab-right.png';
import slabBottom from '../../assets/images/slab-bottom.png';

const SOURCE_W = 1512;
const RAIL_W = 156;
const HEADER_H = 688;
const BOTTOM_H = 159;

export default function SlabFrame({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: ViewStyle;
}) {
  const [width, setWidth] = useState(0);
  const scale = width / SOURCE_W;
  const rail = RAIL_W * scale;
  const headerH = HEADER_H * scale;
  const bottomH = BOTTOM_H * scale;

  return (
    <View style={[styles.root, style]}>
      <View style={styles.frame} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        <Image source={slabHeader} style={[styles.header, { height: headerH }]} resizeMode="stretch" />

        <View style={styles.middle}>
          <Image source={slabLeft} style={[styles.rail, { width: rail }]} resizeMode="stretch" />
          <View style={styles.interior}>{children}</View>
          <Image source={slabRight} style={[styles.rail, { width: rail }]} resizeMode="stretch" />
        </View>

        <Image source={slabBottom} style={[styles.bottom, { height: bottomH }]} resizeMode="stretch" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#000000',
    paddingHorizontal: 4,
    paddingTop: 4,
    paddingBottom: 4,
  },
  frame: {
    flex: 1,
    width: '100%',
  },
  header: {
    width: '100%',
  },
  middle: {
    flex: 1,
    flexDirection: 'row',
  },
  rail: {
    height: '100%',
  },
  interior: {
    flex: 1,
    flexDirection: 'column',
    backgroundColor: colors.bg,
    overflow: 'hidden',
  },
  bottom: {
    width: '100%',
  },
});
