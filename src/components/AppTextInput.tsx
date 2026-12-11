import React, { useState } from 'react';
import { Feather } from '@expo/vector-icons';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from 'react-native';

import { radii, spacing, typography, useAppTheme } from '../theme';

interface AppTextInputProps extends Omit<TextInputProps, 'secureTextEntry'> {
  label: string;
  errorMessage?: string;
  helperText?: string;
  isPassword?: boolean;
}

export function AppTextInput({
  label,
  errorMessage,
  helperText,
  isPassword = false,
  style,
  onFocus,
  onBlur,
  ...rest
}: AppTextInputProps) {
  const { colors } = useAppTheme();
  const [isFocused, setIsFocused] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const hasError = Boolean(errorMessage);

  return (
    <View style={styles.wrapper}>
      <Text style={[styles.label, { color: colors.ink }]}>{label}</Text>

      <View
        style={[
          styles.inputContainer,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
          },
          isFocused && { borderColor: colors.borderFocused, borderWidth: 1.5 },
          hasError && { borderColor: colors.borderError, borderWidth: 1.5 },
        ]}
      >
        <TextInput
          placeholderTextColor={colors.placeholder}
          secureTextEntry={isPassword && !isPasswordVisible}
          style={[styles.input, { color: colors.ink }, style]}
          onFocus={(event) => {
            setIsFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setIsFocused(false);
            onBlur?.(event);
          }}
          {...rest}
        />

        {isPassword ? (
          <Pressable
            accessibilityLabel={
              isPasswordVisible ? 'Hide password' : 'Show password'
            }
            accessibilityRole="button"
            hitSlop={10}
            onPress={() => setIsPasswordVisible((prev) => !prev)}
            style={styles.toggleButton}
          >
            <Feather
              color={colors.muted}
              name={isPasswordVisible ? 'eye-off' : 'eye'}
              size={18}
            />
          </Pressable>
        ) : null}
      </View>

      {hasError ? (
        <Text style={[styles.helperText, { color: colors.error }]}>
          {errorMessage}
        </Text>
      ) : helperText ? (
        <Text style={[styles.helperText, { color: colors.muted }]}>
          {helperText}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 6,
  },
  label: {
    ...typography.label,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 50,
    borderWidth: 1,
    borderRadius: radii.md,
    paddingHorizontal: spacing.base,
  },
  input: {
    flex: 1,
    ...typography.body,
    paddingVertical: spacing.md,
  },
  toggleButton: {
    marginLeft: spacing.sm,
    padding: spacing.xs,
  },
  helperText: {
    ...typography.helper,
  },
});
