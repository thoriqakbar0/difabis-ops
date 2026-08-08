import { env } from "@kastuli/env/native";
import { useQuery } from "@tanstack/react-query";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { trpc } from "@/utils/trpc";

/** Show that the Expo shell can reach Kastuli's shared tRPC API. */
export default function FoundationScreen() {
  const health = useQuery(trpc.healthCheck.queryOptions());
  const connected = health.data?.status === "ok";

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Text style={styles.eyebrow}>KASTULI MOBILE</Text>
        <Text style={styles.title}>Expo foundation</Text>
        <Text style={styles.description}>
          The native client is connected to the same typed API and
          authentication foundation as the web application.
        </Text>

        <View style={styles.statusCard} accessibilityLiveRegion="polite">
          <View style={styles.statusHeading}>
            {health.isPending ? <ActivityIndicator color="#2f684a" /> : null}
            <Text style={styles.statusTitle}>API connection</Text>
          </View>
          <Text
            style={[
              styles.statusValue,
              connected ? styles.connected : styles.disconnected,
            ]}
          >
            {health.isPending
              ? "Checking…"
              : connected
                ? "Connected"
                : "Unable to reach API"}
          </Text>
          <Text style={styles.endpoint}>{env.EXPO_PUBLIC_SERVER_URL}</Text>
        </View>

        <Text style={styles.note}>
          Cashier and management workflows are intentionally not implemented
          yet.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#f4f2e9",
  },
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 24,
  },
  eyebrow: {
    marginBottom: 12,
    color: "#2f684a",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1.4,
  },
  title: {
    color: "#17251d",
    fontSize: 36,
    fontWeight: "700",
    letterSpacing: -1.2,
  },
  description: {
    maxWidth: 520,
    marginTop: 12,
    color: "#5d685f",
    fontSize: 17,
    lineHeight: 25,
  },
  statusCard: {
    maxWidth: 520,
    marginTop: 32,
    padding: 20,
    backgroundColor: "#fffdf8",
    borderColor: "#d9d8cf",
    borderRadius: 16,
    borderWidth: 1,
  },
  statusHeading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  statusTitle: {
    color: "#435047",
    fontSize: 14,
    fontWeight: "600",
  },
  statusValue: {
    marginTop: 14,
    fontSize: 24,
    fontWeight: "700",
  },
  connected: {
    color: "#2f684a",
  },
  disconnected: {
    color: "#a23e35",
  },
  endpoint: {
    marginTop: 8,
    color: "#778078",
    fontFamily: "monospace",
    fontSize: 12,
  },
  note: {
    maxWidth: 520,
    marginTop: 24,
    color: "#747d76",
    fontSize: 14,
    lineHeight: 21,
  },
});
