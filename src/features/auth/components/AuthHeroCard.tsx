import React from 'react';
import { ImageBackground, StyleSheet, Text, View } from 'react-native';

import { radii, spacing, typography, useAppTheme } from '../../../theme';

const HERO_IMAGE_URI =
  'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1000&q=80';

export function AuthHeroCard() {
  const { colors } = useAppTheme();

  return (
    <ImageBackground
      imageStyle={styles.image}
      resizeMode="cover"
      source={{ uri: HERO_IMAGE_URI }}
      style={[styles.card, { backgroundColor: colors.primary }]}
    >
      <View style={[styles.overlay, { backgroundColor: colors.overlayDark }]}>
        <Text style={styles.eyebrow}>EXPLORE · DISCOVER · WANDER</Text>
        <Text style={[styles.headline, { color: colors.white }]}>
          {'Your next adventure\nstarts here.'}
        </Text>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  card: {
    height: 176,
    borderRadius: radii.xl,
    overflow: 'hidden',
  },
  image: {
    borderRadius: radii.xl,
  },
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: spacing.lg,
    gap: 6,
  },
  eyebrow: {
    ...typography.eyebrow,
    color: 'rgba(255, 255, 255, 0.88)',
  },
  headline: {
    ...typography.heroHeadline,
  },
});
