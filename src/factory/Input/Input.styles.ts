import { StyleSheet } from 'react-native';
import { rounded, spacing, ThemeColors, typography } from '../factory';

export const createStyles = (colors: ThemeColors) => StyleSheet.create({
  container: {
    marginBottom: spacing.s7,
    gap: spacing.s3,
  },
  label: {
    fontSize: typography.xs,
    fontWeight: '500',
    color: colors.foregroundMuted,
    marginLeft: 2,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 48,
    backgroundColor: colors.surface,
    borderRadius: rounded.md,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    paddingHorizontal: spacing.s7,
  },
  inputContainerFocused: {
    borderColor: colors.primary,
  },
  inputContainerError: {
    borderColor: colors.error,
  },
  iconContainer: {
    marginRight: spacing.s6,
  },
  input: {
    flex: 1,
    height: '100%',
    color: colors.foreground,
    fontSize: typography.sm,
    padding: 0, // Remove default padding on Android
  },
  errorText: {
    fontSize: typography.xs,
    color: colors.error,
    marginTop: 2,
    marginLeft: 2,
  },
});
