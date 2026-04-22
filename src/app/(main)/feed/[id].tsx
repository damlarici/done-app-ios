import { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ScrollView,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
import { useAccomplishments } from "../../../hooks/useAccomplishments";

export default function EditAccomplishment() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { accomplishments, isLoading, update, remove } =
    useAccomplishments();

  const accomplishment = accomplishments.find((a) => a.id === id);

  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [initialized, setInitialized] = useState(false);

  // Populate form fields once accomplishment data loads
  useEffect(() => {
    if (accomplishment && !initialized) {
      setTitle(accomplishment.title);
      setNote(accomplishment.note ?? "");
      setInitialized(true);
    }
  }, [accomplishment, initialized]);

  if (isLoading && !accomplishment) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#333" />
      </View>
    );
  }

  if (!accomplishment) {
    return (
      <View style={styles.center}>
        <Text style={styles.notFoundText}>Accomplishment not found.</Text>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const hasChanges =
    title.trim() !== accomplishment.title ||
    (note.trim() || null) !== (accomplishment.note || null);

  const handleSave = async () => {
    const trimmedTitle = title.trim();

    if (!trimmedTitle) {
      setError("Title cannot be empty.");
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

    const { error: updateError } = await update(id, {
      title: trimmedTitle,
      note: trimmedNote || null,
    });

    setIsSubmitting(false);

    if (updateError) {
      setError(updateError);
      return;
    }

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.back();
  };

  const handleDelete = () => {
    Alert.alert(
      "Delete Accomplishment",
      `Are you sure you want to delete "${accomplishment.title}"?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            const { error: deleteError } = await remove(id);
            if (deleteError) {
              Alert.alert("Error", deleteError);
              return;
            }
            Haptics.notificationAsync(
              Haptics.NotificationFeedbackType.Success
            );
            router.back();
          },
        },
      ]
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {error && <Text style={styles.error}>{error}</Text>}

        <TextInput
          style={styles.titleInput}
          placeholder="What did you do?"
          value={title}
          onChangeText={setTitle}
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
          <Text style={styles.charCount}>{title.length}/280</Text>
          <TouchableOpacity
            style={[
              styles.saveButton,
              (isSubmitting || !hasChanges) && styles.buttonDisabled,
            ]}
            onPress={handleSave}
            disabled={isSubmitting || !hasChanges}
          >
            {isSubmitting ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.saveButtonText}>Save</Text>
            )}
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.deleteButton}
          onPress={handleDelete}
          disabled={isSubmitting}
        >
          <Text style={styles.deleteButtonText}>Delete Accomplishment</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 24,
    paddingBottom: 48,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingHorizontal: 24,
  },
  notFoundText: {
    fontSize: 16,
    color: "#666",
    marginBottom: 16,
  },
  backButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: "#111",
    borderRadius: 8,
  },
  backButtonText: {
    color: "#fff",
    fontWeight: "600",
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
    marginBottom: 24,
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
  saveButton: {
    backgroundColor: "#111",
    borderRadius: 24,
    paddingHorizontal: 32,
    paddingVertical: 14,
  },
  buttonDisabled: {
    opacity: 0.4,
  },
  saveButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
  deleteButton: {
    marginTop: 32,
    alignItems: "center",
    paddingVertical: 12,
  },
  deleteButtonText: {
    color: "#D32F2F",
    fontSize: 15,
    fontWeight: "500",
  },
});
