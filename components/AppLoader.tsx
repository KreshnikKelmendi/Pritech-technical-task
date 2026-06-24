import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Easing, StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/colors';

type Props = {
  visible: boolean;
};

export function AppLoader({ visible }: Props) {
  const [mounted, setMounted] = useState(true);
  const fade = useRef(new Animated.Value(1)).current;
  const slide = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.timing(slide, {
      toValue: 0,
      duration: 600,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    }).start();
  }, [slide]);

  useEffect(() => {
    if (!visible) {
      Animated.timing(fade, {
        toValue: 0,
        duration: 500,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }).start(() => setMounted(false));
    }
  }, [visible, fade]);

  if (!mounted) return null;

  return (
    <Animated.View style={[styles.overlay, { opacity: fade }]}>
      <Animated.View style={{ transform: [{ translateY: slide }] }}>
        <Text style={styles.title}>My Tasks</Text>
        <Text style={styles.name}>Kreshnik Kelmendi</Text>
      </Animated.View>
      <ActivityIndicator size="large" color="#fff" style={styles.loader} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 999,
  },
  title: {
    fontSize: 36,
    fontWeight: '800',
    color: '#fff',
    textAlign: 'center',
  },
  name: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
    marginTop: 8,
    fontWeight: '500',
  },
  loader: {
    marginTop: 40,
  },
});
