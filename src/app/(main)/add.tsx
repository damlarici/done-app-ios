import { useRef, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import * as Haptics from "expo-haptics";
import { useAccomplishments } from "../../hooks/useAccomplishments";

export default function Add() {
  const { add } = useAccomplishments();
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const titleRef = useRef<TextInput>(null);

  const handleSubmit = async () => {
    const trimmedTitle = title.trim();

    if (!trimmedTitle) {
      setError("What did you accomplish?");
      return;
    }

    if (trimmedTitle.length > 280) {
      setError("Title must be 280 characters or less.");
      return;
    }

    const trimmedNote = note.trim();
    if (trimmedNote.length > 2000) {
      setError("Note must be 2000 characters or less.");
      return;
    }

    setError(null);
    setIsSubmitting(true);

    const { error: addError } = await add({
      title: trimmedTitle,
      note: trimmedNote || null,
    });

    setIsSubmitting(false);

    if (addError) {
      setError(addError);
      return;
    }

    // Success feedback
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setTitle("");
    setNote("");
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 2000);
    titleRef.current?.focus();
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={styles.content}>
        {showSuccess && (
          <View style={styles.successBanner}>
            <Text style={styles.successText}>Logged!</Text>
          </View>
        )}

        {error && <Text style={styles.error}>{error}</Text>}

        <TextInput
          ref={titleRef}
          style={styles.titleInput}
          placeholder="What did you do?"
          value={title}
          onChangeText={setTitle}
          autoFocus
          multiline
          maxLength={280}
          editable={!isSubmitting}
        />

        <TextInput
          style={styles.noteInput}
          placeholder="Add a note (optional)"
          value={note}
          onChangeText={setNote}
          multiline
          maxLength={2000}
          editable={!isSubmitting}
        />

        <View style={styles.footer}>
          <Text style={styles.charCount}>
            {title.length}/280
          </Text>
          <TouchableOpacity
            style={[styles.button, isSubmitting && styles.buttonDisabled]}
            onPress={handleSubmit}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Done.</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  content: {
    flex: 1,
    padding: 24,
  },
  successBanner: {
    backgroundColor: "#E8F5E9",
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    alignItems: "center",
  },
  successText: {
    color: "#2E7D32",
    fontWeight: "600",
    fontSize: 15,
  },
  error: {
    color: "#D32F2F",
    fontSize: 14,
    marginBottom: 16,
    textAlign: "center",
  },
  titleInput: {
    fontSize: 22,
    fontWeight: "600",
    color: "#111",
    minHeight: 60,
    textAlignVertical: "top",
    marginBottom: 12,
  },
  noteInput: {
    fontSize: 16,
    color: "#444",
    minHeight: 100,
    textAlignVertical: "top",
    flex: 1,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#EEE",
  },
  charCount: {
    fontSize: 13,
    color: "#999",
  },
  button: {
    backgroundColor: "#111",
    borderRadius: 24,
    paddingHorizontal: 32,
    paddingVertical: 14,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
});
