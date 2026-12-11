import React, { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Controller, useForm } from 'react-hook-form';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
  AppButton,
  AppTextInput,
  BrandHeader,
  FeedbackBanner,
  ScreenContainer,
} from '../../../components';
import { AuthStackParamList } from '../../../navigation/types';
import { spacing, typography, useAppTheme } from '../../../theme';
import { RegisterFormValues, registerSchema } from '../schemas/authSchemas';
import { registerSimulatedUser } from '../services/authService';

type RegisterScreenProps = NativeStackScreenProps<
  AuthStackParamList,
  'Register'
>;

export function RegisterScreen({ navigation }: RegisterScreenProps) {
  const { colors } = useAppTheme();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: '',
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setIsSubmitting(true);
    setSubmitError(null);
    setSuccessMessage(null);

    try {
      const result = await registerSimulatedUser({
        fullName: values.fullName,
        username: values.username,
        email: values.email,
        password: values.password,
      });

      setSuccessMessage(
        `Account prepared for @${result.username}. ${result.message}`
      );
      reset();
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Unable to create your account right now.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ScreenContainer contentContainerStyle={styles.container}>
      <BrandHeader onBackPress={() => navigation.goBack()} />

      <View style={styles.headerText}>
        <Text style={[styles.title, { color: colors.ink }]}>
          Create your account
        </Text>
        <Text style={[styles.subtitle, { color: colors.muted }]}>
          Join us and start discovering new places.
        </Text>
      </View>

      {successMessage ? (
        <FeedbackBanner
          message={successMessage}
          title="Account created"
          variant="success"
        />
      ) : null}

      {submitError ? (
        <FeedbackBanner
          message={submitError}
          title="Registration failed"
          variant="error"
        />
      ) : null}

      <View style={styles.form}>
        <Controller
          control={control}
          name="fullName"
          render={({ field: { onChange, onBlur, value } }) => (
            <AppTextInput
              autoCapitalize="words"
              autoComplete="name"
              errorMessage={errors.fullName?.message}
              label="Full name"
              placeholder="Your name"
              returnKeyType="next"
              value={value}
              onBlur={onBlur}
              onChangeText={onChange}
            />
          )}
        />

        <Controller
          control={control}
          name="username"
          render={({ field: { onChange, onBlur, value } }) => (
            <AppTextInput
              autoCapitalize="none"
              autoComplete="username"
              autoCorrect={false}
              errorMessage={errors.username?.message}
              label="Username"
              placeholder="Choose a username"
              returnKeyType="next"
              value={value}
              onBlur={onBlur}
              onChangeText={onChange}
            />
          )}
        />

        <Controller
          control={control}
          name="email"
          render={({ field: { onChange, onBlur, value } }) => (
            <AppTextInput
              autoCapitalize="none"
              autoComplete="email"
              autoCorrect={false}
              errorMessage={errors.email?.message}
              keyboardType="email-address"
              label="Email"
              placeholder="you@example.com"
              returnKeyType="next"
              value={value}
              onBlur={onBlur}
              onChangeText={onChange}
            />
          )}
        />

        <Controller
          control={control}
          name="password"
          render={({ field: { onChange, onBlur, value } }) => (
            <AppTextInput
              isPassword
              autoCapitalize="none"
              autoComplete="new-password"
              autoCorrect={false}
              errorMessage={errors.password?.message}
              label="Password"
              placeholder="Create a password"
              returnKeyType="next"
              value={value}
              onBlur={onBlur}
              onChangeText={onChange}
            />
          )}
        />

        <Controller
          control={control}
          name="confirmPassword"
          render={({ field: { onChange, onBlur, value } }) => (
            <AppTextInput
              isPassword
              autoCapitalize="none"
              autoComplete="new-password"
              autoCorrect={false}
              errorMessage={errors.confirmPassword?.message}
              helperText="Use at least 8 characters."
              label="Confirm password"
              placeholder="Re-enter password"
              returnKeyType="done"
              value={value}
              onBlur={onBlur}
              onChangeText={onChange}
              onSubmitEditing={() => {
                void handleSubmit(onSubmit)();
              }}
            />
          )}
        />

        <AppButton
          loading={isSubmitting}
          style={styles.submitButton}
          title="Create account"
          onPress={handleSubmit(onSubmit)}
        />
      </View>

      <Pressable
        accessibilityRole="link"
        hitSlop={8}
        style={styles.footerLinkWrapper}
        onPress={() => navigation.navigate('Login')}
      >
        <Text style={[styles.footerLink, { color: colors.primary }]}>
          Already have an account? Sign in
        </Text>
      </Pressable>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.lg,
  },
  headerText: {
    gap: 4,
  },
  title: {
    ...typography.heading,
  },
  subtitle: {
    ...typography.subtitle,
  },
  form: {
    gap: spacing.base,
  },
  submitButton: {
    marginTop: spacing.xs,
  },
  footerLinkWrapper: {
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  footerLink: {
    ...typography.link,
  },
});
