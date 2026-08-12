import type { NativeStackScreenProps } from '@react-navigation/native-stack';

/** Screens available before authentication. */
export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

/** Screens available once authenticated. */
export type MainStackParamList = {
  Home: undefined;
};

export type AuthStackScreenProps<T extends keyof AuthStackParamList> =
  NativeStackScreenProps<AuthStackParamList, T>;

export type MainStackScreenProps<T extends keyof MainStackParamList> =
  NativeStackScreenProps<MainStackParamList, T>;
