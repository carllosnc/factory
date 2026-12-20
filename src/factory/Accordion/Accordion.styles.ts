import { StyleSheet } from 'react-native';
import { spacing, ThemeColors, typography } from '../factory';

export const createStyles = (colors: ThemeColors) => StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  groupContainer: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.s7,
    paddingHorizontal: spacing.s7,
    backgroundColor: colors.surface,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
  },
  title: {
    fontSize: typography.base,
    fontWeight: '500',
    color: colors.foreground,
  },
  subtitle: {
    fontSize: typography.sm,
    color: colors.foregroundMuted,
    marginTop: spacing.s2,
  },
  leftIconContainer: {
    marginRight: spacing.s6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconWrapper: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: colors.surfaceSubtle,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rightIconContainer: {
    marginLeft: spacing.s6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  expandContainer: {
    overflow: 'hidden',
  },
  expandContent: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingHorizontal: spacing.s7,
    paddingBottom: spacing.s7,
  },
  divider: {
    borderBottomWidth: 1.2,
    borderBottomColor: colors.border,
  },
});
