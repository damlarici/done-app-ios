import { useState } from "react";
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
import { Link } from "expo-router";
import { useAuth } from "../../lib/auth-context";

export default function SignIn() {
  const { signIn, resendConfirmationEmail } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showResendConfirmation, setShowResendConfirmation] = useState(false);
  const [resendMessage, setResendMessage] = useState<string | null>(null);

  const handleSignIn = async () => {
    if (!email.trim() || !password) {
      setError("Email and password are required.");
      return;
    }

    setError(null);
    setResendMessage(null);
    setShowResendConfirmation(false);
    setIsSubmitting(true);

    const { error: signInError, isEmailUnconfirmed } = await signIn(email.trim(), password);

    if (signInError) {
      setError(signInError.message);
      setShowResendConfirmation(isEmailUnconfirmed ?? false);
    }
    setIsSubmitting(false);
  };

  const handleResendConfirmation = async () => {
    setResendMessage(null);
    const { error: resendError } = await resendConfirmationEmail(email.trim());
    if (resendError) {
      setResendMessage(resendError.message);
    } else {
      setResendMessage("Confirmation email sent! Check your inbox.");
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={styles.content}>
        <Text style={styles.title}>Done.</Text>
        <Text style={styles.subtitle}>Welcome back</Text>

        {error && <Text style={styles.error}>{error}</Text>}

        {showResendConfirmation && (
          <TouchableOpacity onPress={handleResendConfirmation}>
            <Text style={styles.resendText}>Resend confirmation email</Text>
          </TouchableOpacity>
        )}

        {resendMessage && (
          <Text style={styles.resendMessage}>{resendMessage}</Text>
        )}

        <TextInput
          style={styles.input}
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
          textContentType="emailAddress"
          editable={!isSubmitting}
        />

        <TextInput
          style={styles.input}
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          textContentType="password"
          editable={!isSubmitting}
        />

        <TouchableOpacity
          style={[styles.button, isSubmitting && styles.buttonDisabled]}
          onPress={handleSignIn}
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Sign In</Text>
          )}
        </TouchableOpacity>

        <Link href="/(auth)/sign-up" asChild>
          <TouchableOpacity style={styles.linkButton}>
            <Text style={styles.linkText}>
              Don't have an account? Sign Up
            </Text>
          </TouchableOpacity>
        </Link>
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
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  title: {
    fontSize: 48,
    fontWeight: "700",
    color: "#111",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 18,
    color: "#666",
    marginBottom: 32,
  },
  error: {
    color: "#D32F2F",
    fontSize: 14,
    marginBottom: 16,
    textAlign: "center",
  },
  input: {
    borderWidth: 1,
    borderColor: "#DDD",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    marginBottom: 12,
    backgroundColor: "#FAFAFA",
  },
  button: {
    backgroundColor: "#111",
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 8,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  linkButton: {
    marginTop: 20,
    alignItems: "center",
  },
  linkText: {
    color: "#666",
    fontSize: 14,
  },
  resendText: {
    color: "#111",
    fontSize: 14,
    fontWeight: "600",
    textAlign: "center",
    marginBottom: 12,
    textDecorationLine: "underline",
  },
  resendMessage: {
    color: "#2E7D32",
    fontSize: 14,
    textAlign: "center",
    marginBottom: 12,
  },
});
