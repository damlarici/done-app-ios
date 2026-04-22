import { useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  RefreshControl,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";
import Markdown from "react-native-markdown-display";
import { useAccomplishments } from "../../../hooks/useAccomplishments";

function formatDate(isoString: string): string {
  const date = new Date(isoString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
  });
}

export default function Feed() {
  const { accomplishments, isLoading, error, refetch, remove } =
    useAccomplishments();
  const router = useRouter();

  // Refetch when the Feed tab gains focus (e.g. after adding on the Add tab)
  useFocusEffect(
    useCallback(() => {
      refetch();
    }, [refetch])
  );

  const handleDelete = (id: string, title: string) => {
    Alert.alert(
      "Delete Accomplishment",
      `Are you sure you want to delete "${title}"?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            const { error } = await remove(id);
            if (error) {
              Alert.alert("Error", error);
            }
          },
        },
      ]
    );
  };

  if (isLoading && accomplishments.length === 0) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#333" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Something went wrong.</Text>
        <TouchableOpacity style={styles.retryButton} onPress={refetch}>
          <Text style={styles.retryText}>Try Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (accomplishments.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={styles.emptyTitle}>No accomplishments yet</Text>
        <Text style={styles.emptySubtitle}>
          Tap the + tab to log your first one.
        </Text>
      </View>
    );
  }

  return (
    <FlatList
      data={accomplishments}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.list}
      refreshControl={
        <RefreshControl refreshing={isLoading} onRefresh={refetch} />
      }
      renderItem={({ item }) => (
        <TouchableOpacity
          style={styles.card}
          onPress={() => router.push(`/(main)/feed/${item.id}`)}
          onLongPress={() => handleDelete(item.id, item.title)}
          delayLongPress={500}
        >
          <Text style={styles.cardTitle}>{item.title}</Text>
          {item.note ? (
            <View style={styles.cardNoteContainer}>
              <Markdown style={markdownStyles}>{item.note}</Markdown>
            </View>
          ) : null}
          <Text style={styles.cardTime}>{formatDate(item.done_at)}</Text>
        </TouchableOpacity>
      )}
    />
  );
}

const markdownStyles = StyleSheet.create({
  body: {
    fontSize: 14,
    color: "#666",
    lineHeight: 20,
  },
  heading1: {
    fontSize: 18,
    fontWeight: "700",
    color: "#333",
    marginBottom: 4,
    marginTop: 4,
  },
  heading2: {
    fontSize: 16,
    fontWeight: "600",
    color: "#444",
    marginBottom: 4,
    marginTop: 4,
  },
  strong: {
    fontWeight: "700",
    color: "#444",
  },
  em: {
    fontStyle: "italic",
  },
  bullet_list: {
    marginBottom: 4,
  },
  ordered_list: {
    marginBottom: 4,
  },
  code_inline: {
    backgroundColor: "#F0F0F0",
    borderRadius: 4,
    paddingHorizontal: 4,
    fontSize: 13,
    fontFamily: "Courier",
    color: "#333",
  },
  fence: {
    backgroundColor: "#F0F0F0",
    borderRadius: 8,
    padding: 12,
    fontSize: 13,
    fontFamily: "Courier",
    color: "#333",
    marginVertical: 4,
  },
  link: {
    color: "#2196F3",
    textDecorationLine: "underline",
  },
  blockquote: {
    borderLeftWidth: 3,
    borderLeftColor: "#DDD",
    paddingLeft: 12,
    marginVertical: 4,
  },
});

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingHorizontal: 24,
  },
  list: {
    padding: 16,
    paddingBottom: 32,
  },
  card: {
    backgroundColor: "#FAFAFA",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#EEE",
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#111",
    marginBottom: 4,
  },
  cardNoteContainer: {
    marginBottom: 8,
  },
  cardTime: {
    fontSize: 12,
    color: "#999",
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: "#333",
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 15,
    color: "#999",
    textAlign: "center",
  },
  errorText: {
    fontSize: 16,
    color: "#D32F2F",
    marginBottom: 16,
  },
  retryButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: "#111",
    borderRadius: 8,
  },
  retryText: {
    color: "#fff",
    fontWeight: "600",
  },
});
