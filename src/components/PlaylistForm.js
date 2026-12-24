import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';

import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { COLORS } from '../constants/theme';
import { useLibraryStore } from '../store/useLibraryStore';
import { validatePlaylist } from '../utils/validation';

import Button from './Button';
import FormField from './FormField';

export default function PlaylistForm({
  initial,
  currentId,
  submitTitle,
  onSubmit,
}) {
  const playlists = useLibraryStore(
    (s) => s.playlists
  );

  const [name, setName] = useState(
    initial?.name ?? ''
  );

  const [description, setDescription] = useState(
    initial?.description ?? ''
  );

  const [errors, setErrors] = useState({});

  const isEditing = Boolean(currentId);

  function submit() {
    const values = {
      name: name.trim(),
      description: description.trim(),
    };

    const result = validatePlaylist(
      values,
      playlists,
      currentId
    );

    setErrors(result);

    if (!Object.keys(result).length) {
      onSubmit(values);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={
        Platform.OS === 'ios'
          ? 'padding'
          : undefined
      }
    >
      <ScrollView
        contentContainerStyle={styles.form}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >

        {/* PLAYLIST HEADER */}

        <LinearGradient
          colors={[
            '#E5D2FA',
            '#FFC8DD',
            '#FFE5F0',
          ]}
          style={styles.hero}
        >
          <View style={styles.artwork}>
            <Ionicons
              name={
                isEditing
                  ? 'create-outline'
                  : 'musical-notes'
              }
              size={52}
              color="#7651A6"
            />
          </View>

          <Text style={styles.heroTitle}>
            {isEditing
              ? 'Make it even better ✨'
              : 'Make it yours ♡'}
          </Text>

          <Text style={styles.heroSubtitle}>
            {isEditing
              ? 'Give your playlist a fresh identity.'
              : 'Create a soundtrack for your mood.'}
          </Text>
        </LinearGradient>

        {/* FORM FIELDS */}

        <View style={styles.formCard}>
          <Text style={styles.sectionTitle}>
            Playlist details
          </Text>

          <FormField
            label="Playlist name"
            value={name}
            onChangeText={(value) => {
              setName(value);

              setErrors((previous) => ({
                ...previous,
                name: undefined,
              }));
            }}
            placeholder="My cozy evening"
            error={errors.name}
            returnKeyType="done"
            onSubmitEditing={submit}
          />

          <FormField
            label="Description (optional)"
            value={description}
            onChangeText={(value) => {
              setDescription(value);

              setErrors((previous) => ({
                ...previous,
                description: undefined,
              }));
            }}
            placeholder="What is this playlist for?"
            error={errors.description}
            multiline
            style={styles.multiline}
          />

          <Text style={styles.counter}>
            {description.length} characters
          </Text>
        </View>

        {/* SUBMIT BUTTON */}

        <Button
          title={submitTitle}
          icon="checkmark"
          onPress={submit}
        />

        {/* INSPIRATION CARD */}

        <View style={styles.tip}>
          <View style={styles.tipIcon}>
            <Ionicons
              name="sparkles-outline"
              size={25}
              color="#9562C7"
            />
          </View>

          <View style={styles.flex}>
            <Text style={styles.tipTitle}>
              Your playlist, your rules.
            </Text>

            <Text style={styles.tipText}>
              Make a playlist for studying,
              relaxing, traveling or simply
              enjoying your favorite moments.
            </Text>
          </View>
        </View>

        <Text style={styles.footer}>
          Every mood has a melody ♡
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },

  form: {
    padding: 16,
    paddingBottom: 35,
    gap: 18,
  },

  hero: {
    padding: 24,
    borderRadius: 28,
    alignItems: 'center',
    gap: 12,
  },

  artwork: {
    width: 108,
    height: 108,
    borderRadius: 28,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  heroTitle: {
    color: '#493653',
    fontSize: 25,
    fontWeight: '900',
    textAlign: 'center',
  },

  heroSubtitle: {
    color: '#806E89',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 20,
  },

  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 18,
    gap: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  sectionTitle: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: '800',
  },

  multiline: {
    minHeight: 110,
    paddingTop: 14,
    textAlignVertical: 'top',
  },

  counter: {
    color: COLORS.textSecondary,
    fontSize: 11,
    textAlign: 'right',
  },

  tip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    backgroundColor: '#FFE5F0',
    borderRadius: 22,
  },

  tipIcon: {
    width: 46,
    height: 46,
    borderRadius: 15,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  tipTitle: {
    color: '#493653',
    fontSize: 14,
    fontWeight: '800',
  },

  tipText: {
    color: '#806E89',
    fontSize: 12,
    lineHeight: 19,
    marginTop: 5,
  },

  footer: {
    color: '#9562C7',
    fontSize: 12,
    textAlign: 'center',
    paddingVertical: 12,
  },
});