import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Feather } from '@expo/vector-icons';
import {
  Modal,
  Button,
  IconButton,
  Input,
  Text,
  Page,
  ListTile,
  ListTileGroup,
  Header,
  spacing,
  useTheme,
  useToast,
} from '../factory';

export const ModalScreen = () => {
  const navigation = useNavigation();
  const { colors } = useTheme();
  const { showToast } = useToast();

  const [basicOpen, setBasicOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [saveOpen, setSaveOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [projectName, setProjectName] = useState('Factory UI');

  return (
    <Page
      scrollable
      contentContainerStyle={styles.content}
      header={
        <Header
          title="Modal"
          onBackPress={() => navigation.goBack()}
        />
      }
    >
      <View style={styles.section}>
        <Text variant="h2">Quick Triggers</Text>
        <Text muted>
          Centered dialogs with smooth fade and slide transitions for focused decisions.
        </Text>

        <View style={styles.quickActions}>
          <IconButton
            variant="primary"
            icon={<Feather name="info" size={20} />}
            label="Basic"
            onPress={() => setBasicOpen(true)}
          />
          <IconButton
            variant="error"
            icon={<Feather name="trash-2" size={20} />}
            label="Delete"
            onPress={() => setDeleteOpen(true)}
          />
          <IconButton
            variant="success"
            icon={<Feather name="check-circle" size={20} />}
            label="Confirm"
            onPress={() => setSaveOpen(true)}
          />
          <IconButton
            variant="base"
            icon={<Feather name="edit-3" size={20} />}
            label="Form"
            onPress={() => setFormOpen(true)}
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text variant="h2">Dialog Patterns</Text>
        <ListTileGroup>
          <ListTile
            title="Basic Modal"
            subtitle="Simple dialog with custom children content"
            leftIcon={<Feather name="message-square" size={20} color={colors.primary} />}
            rightIcon={<Feather name="chevron-right" size={18} color={colors.muted} />}
            onPress={() => setBasicOpen(true)}
            divider
          />
          <ListTile
            title="Destructive Confirmation"
            subtitle="Warn before irreversible actions"
            leftIcon={<Feather name="alert-triangle" size={20} color={colors.error} />}
            rightIcon={<Feather name="chevron-right" size={18} color={colors.muted} />}
            onPress={() => setDeleteOpen(true)}
            divider
          />
          <ListTile
            title="Action Footer"
            subtitle="Dialog with Cancel and Save footer actions"
            leftIcon={<Feather name="save" size={20} color={colors.success} />}
            rightIcon={<Feather name="chevron-right" size={18} color={colors.muted} />}
            onPress={() => setSaveOpen(true)}
            divider
          />
          <ListTile
            title="Form Input Dialog"
            subtitle="Collect quick user input inside a modal"
            leftIcon={<Feather name="edit-2" size={20} color={colors.foreground} />}
            rightIcon={<Feather name="chevron-right" size={18} color={colors.muted} />}
            onPress={() => setFormOpen(true)}
          />
        </ListTileGroup>
      </View>

      {/* Basic Modal */}
      <Modal
        isOpen={basicOpen}
        onClose={() => setBasicOpen(false)}
        title="About Factory"
        description="A high-performance React Native UI kit powered by Skia and Reanimated."
        footer={
          <Button
            title="Got it"
            size="sm"
            onPress={() => setBasicOpen(false)}
          />
        }
      >
        <View style={[styles.infoBox, { backgroundColor: colors.background, borderColor: colors.border }]}>
          <Feather name="zap" size={18} color={colors.primary} />
          <Text style={styles.infoText}>
            Tap outside the dialog or use the button below to dismiss.
          </Text>
        </View>
      </Modal>

      {/* Destructive Confirmation Modal */}
      <Modal
        isOpen={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title="Delete Item"
        description="Are you sure you want to delete this item? This action cannot be undone."
        footer={
          <>
            <Button
              title="Cancel"
              variant="outline"
              size="sm"
              onPress={() => setDeleteOpen(false)}
            />
            <Button
              title="Delete"
              variant="danger"
              size="sm"
              onPress={() => {
                setDeleteOpen(false);
                showToast({
                  title: 'Item deleted',
                  message: 'The item was permanently removed.',
                  variant: 'error',
                });
              }}
            />
          </>
        }
      >
        <Text muted>
          All associated metadata and history will be cleared immediately.
        </Text>
      </Modal>

      {/* Save Changes Modal */}
      <Modal
        isOpen={saveOpen}
        onClose={() => setSaveOpen(false)}
        title="Save Changes"
        description="You have unsaved changes. Do you want to save them before leaving?"
        footer={
          <>
            <Button
              title="Discard"
              variant="outline"
              size="sm"
              onPress={() => setSaveOpen(false)}
            />
            <Button
              title="Save"
              variant="success"
              size="sm"
              onPress={() => {
                setSaveOpen(false);
                showToast({
                  title: 'Changes saved',
                  message: 'Your settings have been synced across devices.',
                  variant: 'success',
                });
              }}
            />
          </>
        }
      >
        <Text muted>Your changes will be synced to all devices.</Text>
      </Modal>

      {/* Form Input Modal */}
      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title="Rename Project"
        description="Choose a clear name for your workspace."
        footer={
          <>
            <Button
              title="Cancel"
              variant="outline"
              size="sm"
              onPress={() => setFormOpen(false)}
            />
            <Button
              title="Update"
              size="sm"
              onPress={() => {
                setFormOpen(false);
                showToast({
                  title: 'Project renamed',
                  message: `Updated to "${projectName.trim() || 'Untitled'}".`,
                  variant: 'info',
                });
              }}
            />
          </>
        }
      >
        <Input
          label="Project Name"
          placeholder="Enter project name"
          value={projectName}
          onChangeText={setProjectName}
        />
      </Modal>
    </Page>
  );
};

const styles = StyleSheet.create({
  content: {
    padding: spacing.s7,
    gap: spacing.s8,
  },
  section: {
    gap: spacing.s5,
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: spacing.s4,
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s4,
    padding: spacing.s5,
    borderRadius: 12,
    borderWidth: 1,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
  },
});
