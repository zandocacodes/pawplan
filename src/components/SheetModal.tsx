import React from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { hitSlopCompact } from '@/theme/tokens';

interface SheetModalProps {
  visible: boolean;
  title: string;
  onClose: () => void;
  onSave: () => void;
  saveLabel?: string;
  children: React.ReactNode;
}

export function SheetModal({
  visible,
  title,
  onClose,
  onSave,
  saveLabel = 'Salvar',
  children,
}: SheetModalProps) {
  const { colors } = useTheme();

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.backdrop}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={[styles.sheet, { backgroundColor: colors.bgCanvas }]}>
          <View style={[styles.grabber, { backgroundColor: colors.borderStrong }]} />
          <View style={styles.navBar}>
            <Pressable onPress={onClose} hitSlop={hitSlopCompact} accessibilityRole="button">
              <Text style={[styles.cancelText, { color: colors.textSecondary }]}>Cancelar</Text>
            </Pressable>
            <Text style={[styles.title, { color: colors.textPrimary }]}>{title}</Text>
            <Pressable onPress={onSave} hitSlop={hitSlopCompact} accessibilityRole="button">
              <Text style={[styles.saveText, { color: colors.brandPrimary }]}>{saveLabel}</Text>
            </Pressable>
          </View>
          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {children}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(17, 19, 18, 0.45)',
  },
  sheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    maxHeight: '88%',
    paddingTop: 10,
    paddingBottom: 28,
  },
  grabber: {
    width: 40,
    height: 4.5,
    borderRadius: 999,
    alignSelf: 'center',
    marginBottom: 12,
  },
  navBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingBottom: 12,
  },
  cancelText: {
    fontSize: 15,
    fontWeight: '400',
  },
  title: {
    fontSize: 17,
    fontWeight: '600',
    letterSpacing: -0.3,
  },
  saveText: {
    fontSize: 15,
    fontWeight: '600',
  },
  content: {
    paddingHorizontal: 18,
    gap: 14,
    paddingBottom: 16,
  },
});
