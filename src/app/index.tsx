import { Redirect } from "expo-router";
import { ActivityIndicator, View, StyleSheet } from "react-native";
import { useAuth } from "../lib/auth-context";

export default function Index() {
  const { session, isLoading } = useAuth();

  // Auth splash gate (Security Amendment Risk #2)
  // Block all navigation/rendering until auth state is resolved
  if (isLoading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#333" />
      </View>
    );
  }

  if (session) {
    return <Redirect href="/(main)/feed" />;
  }

  return <Redirect href="/(auth)/sign-in" />;
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
});
