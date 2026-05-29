import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { colors, radius } from "../constants/theme";

export default function ProgressCard({
  totalTime,
  goal,
  progress,
  isStudying,
  onCheckIn,
  onCheckOut,
  formatTime,
}) {
  return (
    <LinearGradient
      colors={[colors.primary, colors.primaryLight]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.card}
    >
      {/* LABEL */}
      <Text style={styles.label}>TODAY'S PROGRESS</Text>

      {/* TIME + GOAL */}
      <View style={styles.timeRow}>
        <Text style={styles.progressText}>
          {formatTime(totalTime)}
        </Text>
        <Text style={styles.goalText}>
          / {formatTime(goal)}
        </Text>
      </View>

      {/* PROGRESS BAR */}
      <View style={styles.progressBar}>
        <View
          style={[
            styles.progressFill,
            { width: `${Math.min(progress, 100)}%` },
          ]}
        />
      </View>

      {/* SUBTEXT */}
      <Text style={styles.subText}>
        {Math.round(progress)}% of your goal completed 🚀
      </Text>

      {/* BUTTON */}
      <TouchableOpacity
        style={[
          styles.button,
          isStudying && { backgroundColor: "#FF6B6B" },
        ]}
        onPress={isStudying ? onCheckOut : onCheckIn}
      >
        <Text
          style={[
            styles.buttonText,
            isStudying && { color: "#fff" },
          ]}
        >
          {isStudying ? "Stop Session" : "Start Studying"}
        </Text>
      </TouchableOpacity>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 26,
    borderRadius: 30,
    marginBottom: 25,

    shadowColor: "#5B5FEF",
    shadowOpacity: 0.5,
    shadowRadius: 25,
    elevation: 12,
  },

  label: {
    color: "#fff",
    fontSize: 12,
    letterSpacing: 1,
    opacity: 0.8,
    marginBottom: 10,
  },

  timeRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    marginBottom: 10,
  },

  progressText: {
    color: "#fff",
    fontSize: 36,
    fontWeight: "800",
  },

  goalText: {
    color: "#E0E0FF",
    fontSize: 16,
    marginLeft: 6,
    marginBottom: 4,
  },

  progressBar: {
    height: 10,
    backgroundColor: "rgba(255,255,255,0.25)",
    borderRadius: 12,
    overflow: "hidden",
    marginVertical: 12,
  },

  progressFill: {
    height: "100%",
    backgroundColor: "#fff",
    borderRadius: 12,
  },

  subText: {
    color: "#E0E0FF",
    marginBottom: 18,
    fontSize: 13,
  },

  button: {
    backgroundColor: "#fff",
    paddingVertical: 12,
    paddingHorizontal: 22,
    borderRadius: radius.full,
    alignSelf: "flex-start",

    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },

  buttonText: {
    color: colors.primary,
    fontWeight: "700",
  },
});