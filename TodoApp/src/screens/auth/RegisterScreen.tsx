import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Input, Text } from '@/components/ui';
import { useAuthStore } from '@/store/authStore';
import { isValidEmail, MIN_PASSWORD_LENGTH } from '@/utils/validation';
import type { AuthStackScreenProps } from '@/navigation/types';

/** Account creation. Validates email, password length, and confirmation match. */
export const RegisterScreen: React.FC<AuthStackScreenProps<'Register'>> = ({
  navigation,
}) => {
  const register = useAuthStore((s) => s.register);
  const isLoading = useAuthStore((s) => s.isLoading);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<{
    email?: string;
    password?: string;
    confirm?: string;
    form?: string;
  }>({});

  const handleSubmit = async () => {
    const next: typeof errors = {};
    if (!isValidEmail(email)) next.email = 'Enter a valid email address.';
    if (password.length < MIN_PASSWORD_LENGTH)
      next.password = `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
    if (password !== confirm) next.confirm = 'Passwords do not match.';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    try {
      await register({ email, password });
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
            <Text variant="title">Create account</Text>
            <Text variant="muted" className="mt-1">
              Start organizing your tasks today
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
              placeholder="At least 6 characters"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
              error={errors.password}
            />
            <Input
              label="Confirm password"
              placeholder="Re-enter your password"
              secureTextEntry
              value={confirm}
              onChangeText={setConfirm}
              error={errors.confirm}
            />

            {errors.form ? (
              <Text className="text-sm text-red-500">{errors.form}</Text>
            ) : null}

            <Button
              label="Create Account"
              onPress={handleSubmit}
              loading={isLoading}
              className="mt-2"
            />
          </View>

          <View className="mt-6 flex-row justify-center gap-1">
            <Text variant="muted">Already have an account?</Text>
            <Text
              className="text-sm font-semibold text-neutral-900 dark:text-white"
              onPress={() => navigation.navigate('Login')}
            >
              Sign in
            </Text>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};
