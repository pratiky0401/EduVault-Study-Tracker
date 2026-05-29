import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";

export default function TrackerScreen({
  sessionsByDate,
  formatTime,
  goal,
  setGoal,
}) {
  const today = new Date().toISOString().split("T")[0];

  const todaySessions = Array.isArray(sessionsByDate[today])
    ? sessionsByDate[today]
    : [];

  const totalToday = todaySessions.reduce(
    (t, s) => t + Math.floor((s.end - s.start) / 1000),
    0
  );

  const handleSetGoal = () => {
    Alert.alert("Set Daily Goal", "Choose your goal", [
      { text: "4 hours", onPress: () => setGoal(4 * 3600) },
      { text: "6 hours", onPress: () => setGoal(6 * 3600) },
      { text: "8 hours", onPress: () => setGoal(8 * 3600) },
      { text: "10 hours", onPress: () => setGoal(10 * 3600) },
      { text: "Cancel", style: "cancel" },
    ]);
  };

  const getRecentDays = () => {
    const days = [];

    for (let i = 1; i <= 5; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);

      const key = d.toISOString().split("T")[0];

      const sessions = Array.isArray(sessionsByDate[key])
        ? sessionsByDate[key]
        : [];

      const total = sessions.reduce(
        (t, s) => t + Math.floor((s.end - s.start) / 1000),
        0
      );

      const percent = Math.min((total / goal) * 100, 100);

      days.push({
        date: d.toLocaleDateString("en-US", {
          weekday: "short",
          day: "numeric",
        }),
        count: sessions.length,
        total,
        percent,
      });
    }

    return days;
  };

  const recent = getRecentDays();

  const getWeeklyData = () => {
    const data = [];

    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);

      const key = d.toISOString().split("T")[0];

      const sessions = Array.isArray(sessionsByDate[key])
        ? sessionsByDate[key]
        : [];

      const totalHours = sessions.reduce(
        (t, s) => t + (s.end - s.start) / 3600000,
        0
      );

      data.push({
        day: d.toLocaleDateString("en-US", {
          weekday: "short",
        }),
        hours: Math.round(totalHours * 10) / 10,
      });
    }

    return data;
  };

  const weekly = getWeeklyData();

  const maxHours = Math.max(...weekly.map((d) => d.hours), 1);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 120 }}
      showsVerticalScrollIndicator={false}
    >
      {/* HEADER */}
      <LinearGradient
        colors={["#5B5FEF", "#7A7CFF"]}
        style={styles.header}
      >
        <Text style={styles.headerLabel}>TODAY</Text>

        <Text style={styles.headerTime}>
          {formatTime(totalToday)}
        </Text>

        <Text style={styles.headerSub}>
          {todaySessions.length} sessions completed
        </Text>

        <View style={styles.goalRow}>
          <Text style={styles.goalText}>
            Goal: {formatTime(goal)}
          </Text>

          <TouchableOpacity
            style={styles.goalBtn}
            onPress={handleSetGoal}
          >
            <Text style={styles.goalBtnText}>Edit</Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>

      {/* TODAY SESSIONS */}
      <View style={styles.card}>
        <Text style={styles.title}>Sessions Today</Text>

        {todaySessions.length === 0 ? (
          <Text style={styles.empty}>
            No sessions yet 🚀{"\n"}
            Start focusing to track progress
          </Text>
        ) : (
          todaySessions.map((s, i) => {
            const duration = Math.floor(
              (s.end - s.start) / 1000
            );

            const start = new Date(s.start).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            });

            const end = new Date(s.end).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            });

            return (
              <View key={i} style={styles.sessionRow}>
                <View>
                  <Text style={styles.time}>
                    {start} - {end}
                  </Text>

                  <Text style={styles.duration}>
                    {formatTime(duration)}
                  </Text>
                </View>

                <View style={styles.badge}>
                  <Text style={styles.badgeText}>
                    #{i + 1}
                  </Text>
                </View>
              </View>
            );
          })
        )}
      </View>

      {/* RECENT ACTIVITY */}
      <View style={styles.card}>
        <Text style={styles.title}>Recent Activity</Text>

        {recent.map((d, i) => (
          <View key={i} style={styles.recentRow}>
            <View>
              <Text style={styles.recentDate}>{d.date}</Text>

              <Text style={styles.recentSub}>
                {formatTime(d.total)} • {d.count} sessions
              </Text>
            </View>

            <View style={styles.circleWrapper}>
              <View
                style={[
                  styles.circleProgress,
                  {
                    height: `${d.percent}%`,
                  },
                ]}
              />

              <Text style={styles.circleText}>
                {Math.round(d.percent)}%
              </Text>
            </View>
          </View>
        ))}
      </View>

      {/* WEEKLY GRAPH */}
      <View style={styles.card}>
        <Text style={styles.title}>Weekly Study Hours</Text>

        <View style={styles.graphContainer}>
          {weekly.map((d, i) => {
            const isToday = i === weekly.length - 1;

            const height =
              maxHours === 0
                ? 10
                : Math.max((d.hours / maxHours) * 140, 12);

            return (
              <View key={i} style={styles.barContainer}>
                <View
                  style={[
                    styles.bar,
                    {
                      height,
                      backgroundColor: isToday
                        ? "#5B5FEF"
                        : "#C7CBFF",
                    },
                  ]}
                />

                <Text
                  style={[
                    styles.barLabel,
                    isToday && styles.activeLabel,
                  ]}
                >
                  {d.day}
                </Text>

                <Text style={styles.hoursLabel}>
                  {d.hours}h
                </Text>
              </View>
            );
          })}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F6F7FB",
  },

  header: {
    margin: 20,
    padding: 24,
    borderRadius: 28,

    shadowColor: "#5B5FEF",
    shadowOpacity: 0.3,
    shadowRadius: 15,
    elevation: 8,
  },

  headerLabel: {
    color: "#EAEAFF",
    fontSize: 12,
    letterSpacing: 1,
    marginBottom: 6,
  },

  headerTime: {
    color: "#fff",
    fontSize: 34,
    fontWeight: "800",
  },

  headerSub: {
    color: "#E0E0FF",
    marginTop: 4,
    marginBottom: 16,
  },

  goalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  goalText: {
    color: "#fff",
    fontWeight: "500",
  },

  goalBtn: {
    backgroundColor: "#fff",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
  },

  goalBtnText: {
    color: "#5B5FEF",
    fontWeight: "700",
  },

  card: {
    backgroundColor: "#fff",
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 20,
    borderRadius: 24,

    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 4,
  },

  title: {
    fontSize: 17,
    fontWeight: "700",
    marginBottom: 16,
    color: "#111",
  },

  empty: {
    color: "#999",
    textAlign: "center",
    marginVertical: 20,
    lineHeight: 24,
  },

  sessionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",

    paddingVertical: 14,
    borderBottomWidth: 0.5,
    borderColor: "#eee",
  },

  time: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111",
  },

  duration: {
    color: "#777",
    marginTop: 4,
    fontSize: 12,
  },

  badge: {
    backgroundColor: "#EEF0FF",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },

  badgeText: {
    color: "#5B5FEF",
    fontWeight: "700",
  },

  recentRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 18,
  },

  recentDate: {
    fontSize: 15,
    fontWeight: "700",
    color: "#111",
  },

  recentSub: {
    color: "#777",
    marginTop: 4,
    fontSize: 12,
  },

  circleWrapper: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: "#EEF0FF",
    overflow: "hidden",
    justifyContent: "center",
    alignItems: "center",
  },

  circleProgress: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    backgroundColor: "#5B5FEF",
    opacity: 0.25,
  },

  circleText: {
    color: "#5B5FEF",
    fontWeight: "800",
    fontSize: 15,
  },

  graphContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",

    height: 190,
    marginTop: 10,
  },

  barContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-end",
  },

  bar: {
    width: 16,
    borderRadius: 20,
    minHeight: 12,
  },

  barLabel: {
    marginTop: 10,
    fontSize: 11,
    color: "#888",
  },

  activeLabel: {
    color: "#5B5FEF",
    fontWeight: "700",
  },

  hoursLabel: {
    marginTop: 4,
    fontSize: 10,
    color: "#999",
  },
});