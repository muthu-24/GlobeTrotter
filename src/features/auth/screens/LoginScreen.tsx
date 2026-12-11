import React, { useCallback } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Controller, FieldErrors, useForm } from 'react-hook-form';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import {
  AppButton,
  AppTextInput,
  BrandHeader,
  FeedbackBanner,
  ScreenContainer,
} from '../../../components';
import { AuthStackParamList } from '../../../navigation/types';
import { spacing, typography, useAppTheme } from '../../../theme';
import { clearAuthError, loginUser } from '../authSlice';
import { AuthHeroCard } from '../components/AuthHeroCard';
import { LoginFormValues, loginSchema } from '../schemas/authSchemas';

type LoginScreenProps = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export function LoginScreen({ navigation }: LoginScreenProps) {
  const dispatch = useAppDispatch();
  const { colors } = useAppTheme();
  const { isLoading, error } = useAppSelector((state) => state.auth);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: '',
      password: '',
    },
  });

  useFocusEffect(
    useCallback(() => {
      return () => {
        dispatch(clearAuthError());
      };
    }, [dispatch])
  );

  const onSubmit = (values: LoginFormValues) => {
    console.log('[Auth] Login form valid, dispatching loginUser', {
      username: values.username.trim(),
    });
    void dispatch(loginUser(values));
  };

  const onInvalid = (formErrors: FieldErrors<LoginFormValues>) => {
    console.log('[Auth] Login validation failed', Object.keys(formErrors));
  };

  const handleLoginPress = () => {
    console.log('[Auth] Sign in button pressed');
    void handleSubmit(onSubmit, onInvalid)();
  };

  return (
    <ScreenContainer contentContainerStyle={styles.container}>
      <BrandHeader />

      <AuthHeroCard />

      <View style={styles.headerText}>
        <Text style={[styles.title, { color: colors.ink }]}>Welcome back</Text>
        <Text style={[styles.subtitle, { color: colors.muted }]}>
          Sign in to continue exploring the world.
        </Text>
      </View>

      {error ? (
        <FeedbackBanner
          message={error}
          title="Couldn't sign in"
          variant="error"
        />
      ) : null}

      <View style={styles.form}>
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
              placeholder="Enter your username"
              returnKeyType="next"
              value={value}
              onBlur={onBlur}
              onChangeText={(text) => {
                if (error) {
                  dispatch(clearAuthError());
                }
                onChange(text);
              }}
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
              autoComplete="password"
              autoCorrect={false}
              errorMessage={errors.password?.message}
              label="Password"
              placeholder="Enter your password"
              returnKeyType="done"
              value={value}
              onBlur={onBlur}
              onChangeText={(text) => {
                if (error) {
                  dispatch(clearAuthError());
                }
                onChange(text);
              }}
              onSubmitEditing={handleLoginPress}
            />
          )}
        />

        <AppButton
          loading={isLoading}
          style={styles.submitButton}
          title="Sign in"
          onPress={handleLoginPress}
        />
      </View>

      <Pressable
        accessibilityRole="link"
        hitSlop={8}
        style={styles.footerLinkWrapper}
        onPress={() => navigation.navigate('Register')}
      >
        <Text style={[styles.footerLink, { color: colors.primary }]}>
          New here? Create an account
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
    marginTop: spacing.xs,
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
