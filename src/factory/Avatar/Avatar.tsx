import React, { useMemo, useState } from 'react';
import {
  View,
  Image,
  ImageSourcePropType,
  ViewStyle,
  StyleProp,
} from 'react-native';
import { Feather } from '@expo/vector-icons';

import { colors as baseColors } from '../factory';
import { useTheme } from '../ThemeContext';
import { Text } from '../Text/Text';
import { AVATAR_SIZES, AvatarSize, createStyles } from './Avatar.styles';

export type AvatarStatus = 'online' | 'offline' | 'busy' | 'away';

export interface AvatarProps {
  source?: ImageSourcePropType;
  uri?: string;
  name?: string;
  initials?: string;
  size?: AvatarSize;
  status?: AvatarStatus;
  backgroundColor?: string;
  textColor?: string;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  testID?: string;
}

export interface AvatarGroupProps {
  children?: React.ReactNode;
  avatars?: AvatarProps[];
  max?: number;
  size?: AvatarSize;
  overlap?: number;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  testID?: string;
}

export const getInitials = (name?: string): string => {
  if (!name) return '';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '';
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

export const Avatar = ({
  source,
  uri,
  name,
  initials,
  size = 'md',
  status,
  backgroundColor,
  textColor,
  style,
  accessibilityLabel,
  testID,
}: AvatarProps) => {
  const { colors, isDark } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [imageError, setImageError] = useState(false);

  const sizeConfig = AVATAR_SIZES[size];
  const resolvedSource = source ?? (uri ? { uri } : undefined);
  const showImage = Boolean(resolvedSource) && !imageError;
  const resolvedInitials = (initials ?? getInitials(name)).slice(0, 2).toUpperCase();

  const statusColor = useMemo(() => {
    switch (status) {
      case 'online':
        return baseColors.success.t500;
      case 'busy':
        return baseColors.error.t500;
      case 'away':
        return baseColors.warning.t500;
      case 'offline':
      default:
        return colors.muted;
    }
  }, [status, colors.muted]);

  const computedLabel =
    accessibilityLabel ??
    (name
      ? `${name}${status ? `, ${status}` : ''}`
      : status
        ? `User avatar, ${status}`
        : 'User avatar');

  return (
    <View
      style={[
        styles.wrapper,
        { width: sizeConfig.dimension, height: sizeConfig.dimension },
        style,
      ]}
      accessible
      accessibilityRole="image"
      accessibilityLabel={computedLabel}
      testID={testID}
    >
      <View
        style={[
          styles.circle,
          {
            width: sizeConfig.dimension,
            height: sizeConfig.dimension,
          },
          backgroundColor ? { backgroundColor } : undefined,
        ]}
      >
        {showImage && resolvedSource ? (
          <>
            <Image
              source={resolvedSource}
              style={styles.image}
              resizeMode="cover"
              onError={() => setImageError(true)}
              testID={testID ? `${testID}-image` : 'avatar-image'}
            />
            <View
              pointerEvents="none"
              style={[
                styles.imageOutline,
                {
                  borderColor: isDark
                    ? 'rgba(255, 255, 255, 0.1)'
                    : 'rgba(0, 0, 0, 0.1)',
                },
              ]}
            />
          </>
        ) : resolvedInitials ? (
          <Text
            style={[
              styles.initials,
              { fontSize: sizeConfig.fontSize },
              textColor ? { color: textColor } : undefined,
            ]}
          >
            {resolvedInitials}
          </Text>
        ) : (
          <Feather
            name="user"
            size={sizeConfig.iconSize}
            color={textColor ?? colors.muted}
          />
        )}
      </View>

      {status && (
        <View
          style={[
            styles.statusDot,
            {
              width: sizeConfig.statusSize,
              height: sizeConfig.statusSize,
              borderWidth: sizeConfig.borderWidth,
              backgroundColor: statusColor,
            },
          ]}
          testID={testID ? `${testID}-status` : `avatar-status-${status}`}
        />
      )}
    </View>
  );
};

export const AvatarGroup = ({
  children,
  avatars,
  max = 4,
  size = 'md',
  overlap,
  style,
  accessibilityLabel,
  testID,
}: AvatarGroupProps) => {
  const { colors, isDark } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const sizeConfig = AVATAR_SIZES[size];
  const resolvedOverlap = overlap ?? Math.round(sizeConfig.dimension * 0.28);

  const items: React.ReactNode[] = useMemo(() => {
    if (avatars && avatars.length > 0) {
      return avatars.map((avatarProps, index) => (
        <Avatar key={avatarProps.name ?? avatarProps.uri ?? index} size={size} {...avatarProps} />
      ));
    }
    return React.Children.toArray(children).map((child) => {
      if (React.isValidElement<AvatarProps>(child) && !child.props.size) {
        return React.cloneElement(child, { size });
      }
      return child;
    });
  }, [avatars, children, size]);

  const visibleItems = items.slice(0, Math.max(0, max));
  const overflowCount = Math.max(0, items.length - visibleItems.length);

  return (
    <View
      style={[styles.groupContainer, style]}
      accessibilityLabel={
        accessibilityLabel ??
        `${items.length} ${items.length === 1 ? 'person' : 'people'}`
      }
      testID={testID}
    >
      {visibleItems.map((item, index) => (
        <View
          key={index}
          style={[
            styles.groupItemRing,
            index > 0 ? { marginLeft: -resolvedOverlap } : undefined,
            { zIndex: visibleItems.length - index },
          ]}
        >
          {item}
        </View>
      ))}
      {overflowCount > 0 && (
        <View
          style={[
            styles.overflowBadge,
            {
              width: sizeConfig.dimension,
              height: sizeConfig.dimension,
              marginLeft: visibleItems.length > 0 ? -resolvedOverlap : 0,
              zIndex: 0,
            },
          ]}
          accessible
          accessibilityLabel={`And ${overflowCount} more`}
          testID={testID ? `${testID}-overflow` : 'avatar-group-overflow'}
        >
          <Text
            style={[
              styles.overflowText,
              { fontSize: Math.max(11, sizeConfig.fontSize - 2) },
            ]}
          >
            {`+${overflowCount}`}
          </Text>
        </View>
      )}
    </View>
  );
};

export type { AvatarSize };
