import { StyleSheet } from 'react-native';
import { typography } from '../factory';

export const styles = StyleSheet.create({
  toastContainer: {
    position: 'absolute',
    top: 0,
    left: 20,
    right: 20,
  },
  canvas: {
    ...StyleSheet.absoluteFill,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    minHeight: 70,
  },
  iconContainer: {
    marginRight: 12,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: typography.base,
    fontWeight: '700',
    marginBottom: 2,
  },
  message: {
    opacity: 0.85,
    fontSize: typography.sm,
    lineHeight: 18,
  },
});
