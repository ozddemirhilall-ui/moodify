import { useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS } from '../constants/theme';
import { formatTime } from '../utils/format';

// Ek bağımlılık gerektirmeyen sürüklenebilir ilerleme çubuğu
export default function SeekBar({ position, duration, onSeek }) {
  const [width, setWidth] = useState(0);
  const [drag, setDrag] = useState(null); // sürüklerken 0..1 arası oran
  const start = useRef({ x: 0, ratio: 0 });
  const latest = useRef(0);

  const clamp = (v) => Math.max(0, Math.min(1, v));
  const ratio = drag ?? (duration ? clamp(position / duration) : 0);

  const update = (value) => {
    latest.current = clamp(value);
    setDrag(latest.current);
  };

  return (
    <View>
      <View
        style={styles.touch}
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        onStartShouldSetResponder={() => true}
        onResponderTerminationRequest={() => false}
        onResponderGrant={(e) => {
          if (!width) return;
          const value = clamp(e.nativeEvent.locationX / width);
          start.current = { x: e.nativeEvent.pageX, ratio: value };
          update(value);
        }}
        onResponderMove={(e) => {
          if (width) update(start.current.ratio + (e.nativeEvent.pageX - start.current.x) / width);
        }}
        onResponderRelease={() => {
          onSeek(latest.current * duration);
          setDrag(null);
        }}
        onResponderTerminate={() => setDrag(null)}
        accessibilityRole="adjustable"
        accessibilityLabel="Seek bar"
        accessibilityValue={{ text: formatTime(ratio * duration) }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(e) => onSeek(position + (e.nativeEvent.actionName === 'increment' ? 5 : -5))}
      >
        {/* Çocuklar dokunmayı almaz, böylece locationX çubuğa göre ölçülür */}
        <View style={styles.layer}>
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${ratio * 100}%` }]} />
          </View>
          <View style={[styles.thumb, { left: `${ratio * 100}%` }]} />
        </View>
      </View>
      <View style={styles.times}>
        <Text style={styles.time}>{formatTime(ratio * duration)}</Text>
        <Text style={styles.time}>{formatTime(duration)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  touch: { height: 36 },
  layer: { flex: 1, justifyContent: 'center', pointerEvents: 'none' },
  track: { height: 5, borderRadius: 3, backgroundColor: COLORS.border, overflow: 'hidden' },
  fill: { height: 5, backgroundColor: COLORS.primary },
  thumb: { position: 'absolute', width: 16, height: 16, marginLeft: -8, borderRadius: 8, backgroundColor: COLORS.accent },
  times: { flexDirection: 'row', justifyContent: 'space-between' },
  time: { color: COLORS.textSecondary, fontSize: 12, fontVariant: ['tabular-nums'] },
});
