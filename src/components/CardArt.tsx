import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { CardIdentity } from '@/src/types';

interface Props {
  identity: CardIdentity;
  grade?: string;
  size?: number;
  seed?: number;
  radius?: number;
}

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

/**
 * Renders a deterministic "card face" for a given identity. In the live pipeline
 * this slot is filled by the listing photo; the layout mirrors a real card so
 * the feed keeps a consistent, premium rhythm.
 */
export default function CardArt({ identity, grade, size = 84, seed = 0, radius = 8 }: Props) {
  const { h1, h2, accent } = useMemo(() => {
    const base = hash(`${identity.player}${identity.set}${identity.year}`) + seed;
    const hue = base % 360;
    return {
      h1: hue,
      h2: (hue + 48) % 360,
      accent: (hue + 200) % 360,
    };
  }, [identity, seed]);

  const w = size;
  const h = size * 1.4;
  const r = radius;
  const name = identity.player.split(' ').slice(-1)[0];

  return (
    <View style={[styles.wrap, { width: w, height: h, borderRadius: r }]}>
      <Svg width={w} height={h}>
        <Rect x={0} y={0} width={w} height={h} rx={r} fill={`hsl(${h1}, 42%, 18%)`} />
        <Rect x={0} y={0} width={w} height={h * 0.55} rx={r} fill={`hsl(${h2}, 38%, 26%)`} fillOpacity={0.85} />
        <Circle cx={w / 2} cy={h * 0.34} r={w * 0.24} fill={`hsl(${accent}, 45%, 58%)`} fillOpacity={0.3} />
        <Path
          d={`M ${w * 0.16} ${h * 0.6} Q ${w / 2} ${h * 0.32} ${w * 0.84} ${h * 0.6} L ${w * 0.84} ${h * 0.7} L ${w * 0.16} ${h * 0.7} Z`}
          fill={`hsl(${h2}, 42%, 42%)`}
          fillOpacity={0.5}
        />
        <Rect
          x={0.5}
          y={0.5}
          width={w - 1}
          height={h - 1}
          rx={r}
          fill="none"
          stroke={`hsl(${h1}, 60%, 55%)`}
          strokeOpacity={0.55}
          strokeWidth={1}
        />
        {grade ? (
          <>
            <Rect x={2} y={2} width={w * 0.44} height={13} rx={3} fill="#2FE07A" />
            <Rect x={2} y={2} width={w * 0.44} height={13} rx={3} fill="#052013" fillOpacity={0.25} />
          </>
        ) : null}
      </Svg>
      {grade ? (
        <Text style={[styles.grade, { fontSize: Math.max(6, w * 0.075) }]} numberOfLines={1}>
          {grade}
        </Text>
      ) : null}
      <Text style={[styles.name, { fontSize: Math.max(7, w * 0.105) }]} numberOfLines={1}>
        {name.toUpperCase()}
      </Text>
      <Text style={[styles.sub, { fontSize: Math.max(5.5, w * 0.075) }]} numberOfLines={1}>
        {`${identity.year} ${identity.parallel !== 'Base' ? identity.parallel.toUpperCase() : 'BASE'}`}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    overflow: 'hidden',
    backgroundColor: '#12161D',
    justifyContent: 'flex-end',
    paddingHorizontal: 4,
    paddingBottom: 4,
  },
  grade: {
    position: 'absolute',
    top: 3,
    left: 5,
    color: '#052013',
    fontWeight: '800',
  },
  name: { color: '#F2F5F9', fontWeight: '800' },
  sub: { color: '#8B97A8', fontWeight: '700' },
});
