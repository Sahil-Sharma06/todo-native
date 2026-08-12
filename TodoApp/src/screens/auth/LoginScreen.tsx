import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Input, Text } from '@/components/ui';
import { useAuthStore } from '@/store/authStore';
import { isValidEmail } from '@/utils/validation';
import type { AuthStackScreenProps } from '@/navigation/types';

/** Email/password login. Client-side validation, then delegates to authStore. */
export const LoginScreen: React.FC<AuthStackScreenProps<'Login'>> = ({
  navigation,
}) => {
  const login = useAuthStore((s) => s.login);
  const isLoading = useAuthStore((s) => s.isLoading);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>(
    {},
  );

  const handleSubmit = async () => {
    const next: typeof errors = {};
    if (!isValidEmail(email)) next.email = 'Enter a valid email address.';
    if (password.length < 6) next.password = 'Password must be at least 6 characters.';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    try {
      await login({ email, password });
    } catch (e) {
      setErrors({ form: (e as Error).message });
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-neutral-100 dark:bg-black">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View className="flex-1 justify-center px-6">
          <View className="mb-8">
            <Text variant="title">Welcome back</Text>
            <Text variant="muted" className="mt-1">
              Sign in to continue to your tasks
            </Text>
          </View>

          <View className="gap-4">
            <Input
              label="Email"
              placeholder="you@example.com"
              autoCapitalize="none"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
              error={errors.email}
            />
            <Input
              label="Password"
              placeholder="••••••••"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
              error={errors.password}
            />

            {errors.form ? (
              <Text className="text-sm text-red-500">{errors.form}</Text>
            ) : null}

            <Button
              label="Sign In"
              onPress={handleSubmit}
              loading={isLoading}
              className="mt-2"
            />
          </View>

          <View className="mt-6 flex-row justify-center gap-1">
            <Text variant="muted">Don't have an account?</Text>
            <Text
              className="text-sm font-semibold text-neutral-900 dark:text-white"
              onPress={() => navigation.navigate('Register')}
            >
              Sign up
            </Text>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};
