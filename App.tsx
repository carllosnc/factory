import 'react-native-gesture-handler';
import React from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { HomeScreen } from './src/screens/HomeScreen';
import { ButtonsScreen } from './src/screens/ButtonsScreen';
import { TabsScreen } from './src/screens/TabsScreen';
import { ListTileScreen } from './src/screens/ListTileScreen';
import { IconButtonsScreen } from './src/screens/IconButtonsScreen';
import { TextScreen } from './src/screens/TextScreen';
import { DividerScreen } from './src/screens/DividerScreen';
import { SelectionScreen } from './src/screens/SelectionScreen';
import { InputsScreen } from './src/screens/InputsScreen';
import { SlidersScreen } from './src/screens/SlidersScreen';
import { BottomBarScreen } from './src/screens/BottomBarScreen';
import { SpinnerScreen } from './src/screens/SpinnerScreen';
import { BottomSheetScreen } from './src/screens/BottomSheetScreen';
import { DrawerScreen } from './src/screens/DrawerScreen';
import { AccordionScreen } from './src/screens/AccordionScreen';
import { ToastScreen } from './src/screens/ToastScreen';
import { ModalScreen } from './src/screens/ModalScreen';
import { CardScreen } from './src/screens/CardScreen';
import { AvatarScreen } from './src/screens/AvatarScreen';
import { BadgeScreen } from './src/screens/BadgeScreen';
import { ChipScreen } from './src/screens/ChipScreen';
import { SelectScreen } from './src/screens/SelectScreen';
import { AlertScreen } from './src/screens/AlertScreen';
import { SkeletonScreen } from './src/screens/SkeletonScreen';
import { ProgressBarScreen } from './src/screens/ProgressBarScreen';
import { SegmentedControlScreen } from './src/screens/SegmentedControlScreen';
import { SearchBarScreen } from './src/screens/SearchBarScreen';
import { OtpInputScreen } from './src/screens/OtpInputScreen';
import { EmptyStateScreen } from './src/screens/EmptyStateScreen';
import { customTransitionSpec, customIOSInterpolator, ThemeProvider, ToastProvider } from './src/factory';

const Stack = createStackNavigator();

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider>
        <ToastProvider>
          <NavigationContainer>
            <Stack.Navigator
              screenOptions={{
                headerShown: false,
                gestureEnabled: false,
                gestureDirection: 'horizontal',
                transitionSpec: {
                  open: customTransitionSpec,
                  close: customTransitionSpec,
                },
                cardStyleInterpolator: customIOSInterpolator,
                cardStyle: { backgroundColor: 'transparent' },
              }}
            >
              <Stack.Screen name="Home" component={HomeScreen} />
              <Stack.Screen name="Buttons" component={ButtonsScreen} />
              <Stack.Screen name="Tabs" component={TabsScreen} />
              <Stack.Screen name="BottomSheet" component={BottomSheetScreen} />
              <Stack.Screen name="ListTiles" component={ListTileScreen} />
              <Stack.Screen name="IconButtons" component={IconButtonsScreen} />
              <Stack.Screen name="Typography" component={TextScreen} />
              <Stack.Screen name="Dividers" component={DividerScreen} />
              <Stack.Screen name="Selection" component={SelectionScreen} />
              <Stack.Screen name="Inputs" component={InputsScreen} />
              <Stack.Screen name="Sliders" component={SlidersScreen} />
              <Stack.Screen name="BottomBar" component={BottomBarScreen} />
              <Stack.Screen name="Spinners" component={SpinnerScreen} />
              <Stack.Screen name="Drawer" component={DrawerScreen} />
              <Stack.Screen name="Accordions" component={AccordionScreen} />
              <Stack.Screen name="Toasts" component={ToastScreen} />
              <Stack.Screen name="Modal" component={ModalScreen} />
              <Stack.Screen name="Cards" component={CardScreen} />
              <Stack.Screen name="Avatars" component={AvatarScreen} />
              <Stack.Screen name="Badges" component={BadgeScreen} />
              <Stack.Screen name="Chips" component={ChipScreen} />
              <Stack.Screen name="Select" component={SelectScreen} />
              <Stack.Screen name="Alerts" component={AlertScreen} />
              <Stack.Screen name="Skeletons" component={SkeletonScreen} />
              <Stack.Screen name="Progress" component={ProgressBarScreen} />
              <Stack.Screen name="SegmentedControl" component={SegmentedControlScreen} />
              <Stack.Screen name="SearchBar" component={SearchBarScreen} />
              <Stack.Screen name="OtpInput" component={OtpInputScreen} />
              <Stack.Screen name="EmptyState" component={EmptyStateScreen} />
            </Stack.Navigator>

          </NavigationContainer>
        </ToastProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
