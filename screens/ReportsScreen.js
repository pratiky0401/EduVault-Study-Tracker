import { View, Text, StyleSheet, ScrollView } from "react-native";

import { LinearGradient } from "expo-linear-gradient";

export default function ReportsScreen({
  totalTime,
  sessionsByDate,
  studyData,
}) {
  const today = new Date().toISOString().split("T")[0];

  const todaySessions = Array.isArray(sessionsByDate[today])
    ? sessionsByDate[today]
    : [];

  const totalSeconds = totalTime || 0;

  const hours = Math.floor(totalSeconds / 3600);

  const minutes = Math.floor((totalSeconds % 3600) / 60);

  const sessionsCount = todaySessions.length;

  const goal = 8 * 60 * 60;

  const progress = Math.min((totalSeconds / goal) * 100, 100);

  // WEEKLY DATA
  const getLast7Days = () => {
    const days = [];

    for (let i = 6; i >= 0; i--) {
      const d = new Date();

      d.setDate(d.getDate() - i);

      const key = d.toISOString().split("T")[0];

      const sessions = Array.isArray(sessionsByDate[key])
        ? sessionsByDate[key]
        : [];

      const time = sessions.reduce(
        (t, s) => t + Math.floor((s.end - s.start) / 1000),
        0,
      );

      days.push({
        day: d.toLocaleDateString("en-US", {
          weekday: "short",
        }),
        time,
      });
    }

    return days;
  };

  const weekly = getLast7Days();

  const maxTime = Math.max(...weekly.map((d) => d.time), 1);

  // SUBJECTS
  const subjects = Object.keys(studyData || {}).map((subj) => {
    const tasks = Array.isArray(studyData[subj]) ? studyData[subj] : [];

    const done = tasks.filter((t) => t.done).length;

    const total = tasks.length;

    return {
      name: subj,
      percent: total ? (done / total) * 100 : 0,
    };
  });

  // STREAK
  const getStreak = () => {
    let streak = 0;

    let d = new Date();

    while (true) {
      const key = d.toISOString().split("T")[0];

      const sessions = Array.isArray(sessionsByDate[key])
        ? sessionsByDate[key]
        : [];

      if (sessions.length > 0) {
        streak++;

        d.setDate(d.getDate() - 1);
      } else {
        break;
      }
    }

    return streak;
  };

  const streak = getStreak();

  const avgSession =
    sessionsCount > 0 ? Math.floor(totalSeconds / sessionsCount / 60) : 0;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{
        paddingBottom: 120,
      }}
      showsVerticalScrollIndicator={false}
    >
      {/* STREAK */}
      <LinearGradient colors={["#5B5FEF", "#7A7CFF"]} style={styles.streakCard}>
        <Text style={styles.streakSmall}>Daily Momentum</Text>

        <Text style={styles.streakBig}>{streak} Day Streak 🔥</Text>

        <Text style={styles.streakSub}>
          Keep the fire burning. You're doing great.
        </Text>
      </LinearGradient>

      {/* TODAY SUMMARY */}
      <View style={styles.card}>
        <View style={styles.headerRow}>
          <Text style={styles.cardTitle}>Today Summary</Text>

          <Text style={styles.activeTag}>
            {progress >= 100
              ? "GOAL DONE"
              : progress >= 70
                ? "ON FIRE"
                : progress >= 40
                  ? "FOCUSED"
                  : sessionsCount > 0
                    ? "ACTIVE"
                    : "IDLE"}
          </Text>
        </View>

        <View style={styles.row}>
          <View style={styles.statBox}>
            <Text style={styles.big}>
              {hours}h {minutes}m
            </Text>

            <Text style={styles.label}>Time</Text>
          </View>

          <View style={styles.statBox}>
            <Text style={styles.big}>{sessionsCount}</Text>

            <Text style={styles.label}>Sessions</Text>
          </View>

          <View style={styles.statBox}>
            <Text style={styles.big}>{Math.floor(progress)}%</Text>

            <Text style={styles.label}>Goal</Text>
          </View>
        </View>

        <View style={styles.progressBar}>
          <View
            style={[
              styles.fill,
              {
                width: `${progress}%`,
              },
            ]}
          />
        </View>
      </View>

      {/* WEEKLY GRAPH */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Weekly Activity</Text>

        <View style={styles.graphContainer}>
          {weekly.map((d, i) => {
            const isToday = i === weekly.length - 1;

            const height =
              maxTime === 0 ? 12 : Math.max((d.time / maxTime) * 140, 14);

            return (
              <View key={i} style={styles.barContainer}>
                <View
                  style={[
                    styles.bar,
                    {
                      height,
                      backgroundColor: isToday ? "#5B5FEF" : "#C7CBFF",
                    },
                  ]}
                />

                <Text style={[styles.day, isToday && styles.activeDay]}>
                  {d.day}
                </Text>
              </View>
            );
          })}
        </View>
      </View>

      {/* SUBJECT PROGRESS */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Curriculum Progress</Text>

        {subjects.length === 0 ? (
          <Text style={styles.empty}>No study data yet</Text>
        ) : (
          subjects.map((s, i) => (
            <View key={i} style={{ marginBottom: 18 }}>
              <View style={styles.subjectRow}>
                <Text style={styles.subjectName}>{s.name}</Text>

                <Text style={styles.percent}>{Math.floor(s.percent)}%</Text>
              </View>

              <View style={styles.progressBar}>
                <View
                  style={[
                    styles.fill,
                    {
                      width: `${s.percent}%`,
                    },
                  ]}
                />
              </View>
            </View>
          ))
        )}
      </View>

      {/* INSIGHTS */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Focus Insights</Text>

        <Text style={styles.insight}>Sessions Today: {sessionsCount}</Text>

        <Text style={styles.insight}>Avg Session: {avgSession} min</Text>

        <Text style={styles.insight}>
          Productivity:{" "}
          {progress >= 100
            ? "Excellent 🚀"
            : progress >= 70
              ? "Great 🔥"
              : progress >= 40
                ? "Good 👍"
                : "Needs Focus 📚"}
        </Text>
      </View>

      {/* QUOTE */}
      <View style={styles.quoteBox}>
        <Text style={styles.quote}>
          "Success is the sum of small efforts, repeated daily."
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F6F7FB",
    padding: 20,
  },

  streakCard: {
    padding: 24,
    borderRadius: 28,
    marginBottom: 20,

    shadowColor: "#5B5FEF",
    shadowOpacity: 0.35,
    shadowRadius: 14,
    elevation: 8,
  },

  streakSmall: {
    color: "#E0E0FF",
    marginBottom: 6,
    fontSize: 12,
  },

  streakBig: {
    color: "#fff",
    fontSize: 28,
    fontWeight: "800",
  },

  streakSub: {
    color: "#EAEAFF",
    marginTop: 6,
    fontSize: 13,
  },

  card: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 24,
    marginBottom: 20,

    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 4,
  },

  cardTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#111",
  },

  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },

  activeTag: {
    fontSize: 10,
    backgroundColor: "#EEF0FF",
    color: "#5B5FEF",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    overflow: "hidden",
    fontWeight: "700",
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  statBox: {
    backgroundColor: "#F4F6FB",
    width: "30%",
    borderRadius: 18,
    paddingVertical: 18,
    alignItems: "center",
  },

  big: {
    fontSize: 17,
    fontWeight: "800",
    color: "#111",
  },

  label: {
    marginTop: 4,
    color: "#777",
    fontSize: 12,
  },

  progressBar: {
    height: 7,
    backgroundColor: "#ECECEC",
    borderRadius: 10,
    marginTop: 14,
    overflow: "hidden",
  },

  fill: {
    height: "100%",
    backgroundColor: "#5B5FEF",
    borderRadius: 10,
  },

  graphContainer: {
    height: 190,
    marginTop: 20,

    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },

  barContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-end",
  },

  bar: {
    width: 16,
    borderRadius: 20,
    minHeight: 14,
  },

  day: {
    marginTop: 10,
    fontSize: 11,
    color: "#888",
  },

  activeDay: {
    color: "#5B5FEF",
    fontWeight: "700",
  },

  subjectRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },

  subjectName: {
    fontWeight: "700",
    fontSize: 14,
    color: "#111",
  },

  percent: {
    color: "#5B5FEF",
    fontWeight: "700",
  },

  insight: {
    color: "#444",
    marginBottom: 10,
    fontSize: 14,
  },

  quoteBox: {
    marginTop: 10,
    alignItems: "center",
    paddingHorizontal: 10,
  },

  quote: {
    textAlign: "center",
    color: "#777",
    fontStyle: "italic",
    lineHeight: 22,
  },

  empty: {
    color: "#888",
    marginTop: 10,
  },
});
