import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';

export interface SegmentOption<T extends string> {
  value: T;
  label: string;
  icon?: (color: string) => React.ReactNode;
}

interface SegmentedControlProps<T extends string> {
  options: SegmentOption<T>[];
  selected: T;
  onChange: (value: T) => void;
  height?: number;
}

export function SegmentedControl<T extends string>({
  options,
  selected,
  onChange,
  height = 38,
}: SegmentedControlProps<T>) {
  const { colors, isDark } = useTheme();

  return (
    <View
      style={[
        styles.track,
        { backgroundColor: colors.bgSubtle, height },
      ]}
      accessibilityRole="tablist"
    >
      {options.map((opt) => {
        const isActive = opt.value === selected;
        const fg = isActive ? colors.textPrimary : colors.textSecondary;
        return (
          <Pressable
            key={opt.value}
            onPress={() => onChange(opt.value)}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            style={[
              styles.segment,
              isActive && {
                backgroundColor: colors.bgSegment,
                ...(isDark
                  ? {}
                  : {
                      shadowColor: '#1C1B19',
                      shadowOpacity: 0.06,
                      shadowRadius: 6,
                      shadowOffset: { width: 0, height: 2 },
                      elevation: 1,
                    }),
              },
            ]}
          >
            {opt.icon ? opt.icon(fg) : null}
            <Text
              style={[
                styles.label,
                { color: fg, fontWeight: isActive ? '600' : '500' },
              ]}
              numberOfLines={1}
            >
              {opt.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    padding: 3,
    borderRadius: 11,
    gap: 3,
  },
  segment: {
    flex: 1,
    borderRadius: 8.5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 8,
  },
  label: {
    fontSize: 13,
  },
});
