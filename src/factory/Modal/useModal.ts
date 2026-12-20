import React, { useEffect } from 'react';
import {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  runOnJS,
  Easing,
  useReducedMotion,
} from 'react-native-reanimated';

interface UseModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const MODAL_ENTER_DURATION = 220;
const MODAL_EXIT_DURATION = 150;
const MODAL_EASING = Easing.out(Easing.ease);

export const useModal = ({ isOpen, onClose }: UseModalProps) => {
  const reducedMotion = useReducedMotion();
  const [visible, setVisible] = React.useState(isOpen);

  const translateY = useSharedValue(reducedMotion ? 0 : 12);
  const opacity = useSharedValue(0);

  const closeModal = () => {
    if (reducedMotion) {
      translateY.value = 0;
    } else {
      translateY.value = withTiming(-12, {
        duration: MODAL_EXIT_DURATION,
        easing: MODAL_EASING,
      });
    }
    opacity.value = withTiming(
      0,
      { duration: MODAL_EXIT_DURATION, easing: MODAL_EASING },
      (finished) => {
        if (finished) {
          runOnJS(setVisible)(false);
          runOnJS(onClose)();
        }
      }
    );
  };

  useEffect(() => {
    if (isOpen) {
      setVisible(true);
      if (reducedMotion) {
        translateY.value = 0;
        opacity.value = withTiming(1, {
          duration: MODAL_EXIT_DURATION,
          easing: MODAL_EASING,
        });
      } else {
        translateY.value = 12;
        translateY.value = withTiming(0, {
          duration: MODAL_ENTER_DURATION,
          easing: MODAL_EASING,
        });
        opacity.value = withTiming(1, {
          duration: MODAL_ENTER_DURATION,
          easing: MODAL_EASING,
        });
      }
    } else if (visible) {
      closeModal();
    }
  }, [isOpen, reducedMotion]);

  const animatedModalStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity: opacity.value,
  }));

  const animatedOverlayStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return {
    visible,
    animatedModalStyle,
    animatedOverlayStyle,
    closeModal,
  };
};
