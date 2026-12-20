import React, { useEffect } from 'react';
import { Dimensions } from 'react-native';
import {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
  useReducedMotion,
} from 'react-native-reanimated';
import { Gesture } from 'react-native-gesture-handler';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface UseBottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  height: number;
}

const SHEET_REDUCED_DURATION = 150;
const SHEET_SPRING_CONFIG = {
  damping: 26,
  stiffness: 220,
  mass: 0.8,
  overshootClamping: true,
};

export const useBottomSheet = ({ isOpen, onClose, height }: UseBottomSheetProps) => {
  const reducedMotion = useReducedMotion();
  const [visible, setVisible] = React.useState(isOpen);

  const translateY = useSharedValue(reducedMotion ? 0 : SCREEN_HEIGHT);
  const opacity = useSharedValue(0);

  const closeSheet = () => {
    if (reducedMotion) {
      translateY.value = 0;
      opacity.value = withTiming(
        0,
        { duration: SHEET_REDUCED_DURATION },
        (finished) => {
          if (finished) {
            runOnJS(setVisible)(false);
            runOnJS(onClose)();
          }
        }
      );
      return;
    }

    opacity.value = withTiming(0, { duration: 150 });
    translateY.value = withTiming(SCREEN_HEIGHT, { duration: 200 }, (finished) => {
      if (finished) {
        runOnJS(setVisible)(false);
        runOnJS(onClose)();
      }
    });
  };

  useEffect(() => {
    if (isOpen) {
      setVisible(true);
      if (reducedMotion) {
        translateY.value = 0;
        opacity.value = withTiming(1, { duration: SHEET_REDUCED_DURATION });
      } else {
        translateY.value = withSpring(0, SHEET_SPRING_CONFIG);
        opacity.value = withTiming(1, { duration: 200 });
      }
    } else if (visible) {
      closeSheet();
    }
  }, [isOpen, reducedMotion]);

  const panGesture = Gesture.Pan()
    .onUpdate((event) => {
      if (event.translationY > 0) {
        translateY.value = event.translationY;
        opacity.value = 1 - event.translationY / height;
      }
    })
    .onEnd((event) => {
      if (event.translationY > height / 3 || event.velocityY > 500) {
        runOnJS(closeSheet)();
      } else if (reducedMotion) {
        translateY.value = 0;
        opacity.value = withTiming(1, { duration: SHEET_REDUCED_DURATION });
      } else {
        translateY.value = withSpring(0, SHEET_SPRING_CONFIG);
        opacity.value = withTiming(1, { duration: 200 });
      }
    });

  const tapGesture = Gesture.Tap().onStart(() => {
    runOnJS(closeSheet)();
  });

  const animatedSheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity: reducedMotion ? opacity.value : 1,
    height,
  }));

  const animatedOverlayStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return {
    visible,
    panGesture,
    tapGesture,
    animatedSheetStyle,
    animatedOverlayStyle,
    closeSheet,
  };
};
