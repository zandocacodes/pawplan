import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { usePawPlan } from '@/data/PawPlanContext';
import { useTheme } from '@/theme/ThemeProvider';
import { hitSlopCompact } from '@/theme/tokens';

export function UndoToast() {
  const { toast } = usePawPlan();
  const { colors, isDark } = useTheme();

  if (!toast) {
    return null;
  }

  return (
    <View style={styles.wrapper} pointerEvents="box-none">
      <View
        style={[
          styles.toast,
          {
            backgroundColor: isDark ? '#232825' : '#1C1B19',
            borderColor: colors.borderStrong,
          },
        ]}
        accessibilityLiveRegion="polite"
      >
        <Text style={styles.message} numberOfLines={2}>
          {toast.message}
        </Text>
        {toast.onUndo && toast.undoLabel ? (
          <Pressable
            onPress={toast.onUndo}
            hitSlop={hitSlopCompact}
            accessibilityRole="button"
            style={styles.undoButton}
          >
            <Text style={[styles.undoText, { color: '#87C2A2' }]}>{toast.undoLabel}</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 18,
    right: 18,
    bottom: 86,
    alignItems: 'center',
    zIndex: 100,
  },
  toast: {
    width: '100%',
    maxWidth: 420,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  message: {
    flex: 1,
    color: '#F3EFE8',
    fontSize: 13.5,
    fontWeight: '500',
  },
  undoButton: {
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
  undoText: {
    fontSize: 13.5,
    fontWeight: '700',
  },
});
