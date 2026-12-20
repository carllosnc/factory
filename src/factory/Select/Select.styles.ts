import { StyleSheet } from 'react-native';
import { rounded, spacing, ThemeColors, typography } from '../factory';

export const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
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
    trigger: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      minHeight: 48,
      backgroundColor: colors.surface,
      borderRadius: rounded.md,
      borderWidth: 1.5,
      borderColor: colors.borderStrong,
      paddingHorizontal: spacing.s7,
      gap: spacing.s5,
    },
    triggerFocused: {
      borderColor: colors.primary,
    },
    triggerPressed: {
      backgroundColor: colors.surfaceSubtle,
      opacity: 0.9,
    },
    triggerError: {
      borderColor: colors.error,
    },
    triggerDisabled: {
      opacity: 0.5,
    },
    triggerText: {
      flex: 1,
      fontSize: typography.sm,
      color: colors.foreground,
    },
    triggerPlaceholder: {
      color: colors.foregroundMuted,
    },
    errorText: {
      fontSize: typography.xs,
      color: colors.error,
      marginTop: 2,
      marginLeft: 2,
    },
    sheetHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingBottom: spacing.s6,
      marginBottom: spacing.s6,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      gap: spacing.s5,
    },
    sheetTitle: {
      flex: 1,
      color: colors.foreground,
    },
    closeButton: {
      width: 32,
      height: 32,
      borderRadius: rounded.full,
      backgroundColor: colors.surfaceSubtle,
      alignItems: 'center',
      justifyContent: 'center',
    },
    sheetFooter: {
      paddingTop: spacing.s6,
      marginTop: spacing.s4,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    doneButton: {
      height: 44,
      borderRadius: rounded.lg,
      backgroundColor: colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    doneButtonText: {
      fontSize: typography.base,
      fontWeight: '600',
      color: colors.onPrimary,
    },
    searchContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      height: 42,
      borderRadius: rounded.md,
      backgroundColor: colors.surfaceSubtle,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: spacing.s6,
      marginBottom: spacing.s6,
      gap: spacing.s4,
    },
    searchInput: {
      flex: 1,
      height: '100%',
      color: colors.foreground,
      fontSize: typography.sm,
      padding: 0,
    },
    optionsList: {
      flex: 1,
    },
    optionsListContent: {
      gap: spacing.s3,
      paddingBottom: spacing.s5,
    },
    optionRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: spacing.s6,
      paddingHorizontal: spacing.s6,
      borderRadius: rounded.lg,
      borderWidth: 1,
      borderColor: 'transparent',
      gap: spacing.s5,
    },
    optionRowSelected: {
      backgroundColor: colors.primarySubtle,
      borderColor: 'rgba(37, 99, 235, 0.16)',
    },
    optionRowDisabled: {
      opacity: 0.45,
    },
    optionIcon: {
      justifyContent: 'center',
      alignItems: 'center',
    },
    optionContent: {
      flex: 1,
      gap: spacing.s2,
    },
    optionLabel: {
      fontSize: typography.base,
      fontWeight: '500',
      color: colors.foreground,
    },
    optionLabelSelected: {
      color: colors.foreground,
      fontWeight: '600',
    },
    optionSubtitle: {
      fontSize: typography.xs,
      color: colors.foregroundMuted,
    },
    checkBox: {
      width: 22,
      height: 22,
      borderRadius: rounded.sm,
      borderWidth: 1.5,
      borderColor: colors.borderStrong,
      alignItems: 'center',
      justifyContent: 'center',
    },
    checkBoxSelected: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    emptyContainer: {
      paddingVertical: spacing.s10,
      alignItems: 'center',
      justifyContent: 'center',
    },
    emptyText: {
      fontSize: typography.sm,
      color: colors.foregroundMuted,
    },
  });
