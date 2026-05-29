import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { useEffect, useState } from "react";
import { auth, db } from "../services/firebase";
import { doc, getDoc } from "firebase/firestore";

import ProgressCard from "../components/ProgressCard";
import ActionCard from "../components/ActionCard";
import { colors, spacing } from "../constants/theme";

export default function DashboardScreen({
  totalTime,
  goal,
  progress,
  isStudying,
  handleCheckIn,
  handleCheckOut,
  formatTime,
  sessionsCount,
  navigation,
}) {
  const [name, setName] = useState("User");

  const userId = auth.currentUser?.uid;

  useEffect(() => {
    const loadUser = async () => {
      try {
        const docRef = doc(db, "users", userId);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          setName(docSnap.data().name || "User");
        }
      } catch (err) {
        console.log(err);
      }
    };

    if (userId) loadUser();
  }, [userId]);

  const initial = name?.charAt(0)?.toUpperCase() || "U";

  const actions = [
    { name: "Study", screen: "Study" },
    { name: "Tracker", screen: "Tracker" },
    { name: "Reminder", screen: "Reminder" },
    { name: "Expense", screen: "Expense" },
    { name: "Focus", screen: "Focus" },
    { name: "Reports", screen: "Reports" },
  ];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 60 }}
      showsVerticalScrollIndicator={false}
    >
      
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Welcome back 👋</Text>
          <Text style={styles.title}>{name}</Text>
        </View>

        <TouchableOpacity
          style={styles.avatar}
          onPress={() => navigation.navigate("Profile")}
        >
          <Text style={styles.avatarText}>{initial}</Text>
        </TouchableOpacity>
      </View>

      
      {/* <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{formatTime(totalTime)}</Text>
          <Text style={styles.statLabel}>Today's Focus</Text>
        </View>

        <View style={styles.statCard}>
          <Text style={styles.statValue}>{Math.round(progress)}%</Text>
          <Text style={styles.statLabel}>Goal Done</Text>
        </View>
      </View> */}

      {/* PROGRESS */}
      <ProgressCard
        totalTime={totalTime}
        goal={goal}
        progress={progress}
        isStudying={isStudying}
        onCheckIn={handleCheckIn}
        onCheckOut={handleCheckOut}
        formatTime={formatTime}
      />

      {/* SESSION TEXT */}
      <Text style={styles.sessions}>
        Sessions today: {sessionsCount}
      </Text>

      {/* GRID */}
      <View style={styles.grid}>
        {actions.map((item, index) => (
          <ActionCard
            key={index}
            title={item.name}
            onPress={() =>
              item.screen && navigation.navigate(item.screen)
            }
          />
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: spacing.screen,
    backgroundColor: colors.background,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 25,
  },

  greeting: {
    fontSize: 13,
    color: colors.subText,
  },

  title: {
    fontSize: 28,
    fontWeight: "700",
    color: colors.text,
  },

  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#5B5FEF",
    justifyContent: "center",
    alignItems: "center",

    shadowColor: "#5B5FEF",
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 8,
  },

  avatarText: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "700",
  },

  
  // statsRow: {
  //   flexDirection: "row",
  //   justifyContent: "space-between",
  //   marginBottom: 20,
  // },

  // statCard: {
  //   width: "48%",
  //   backgroundColor: "#fff",
  //   padding: 16,
  //   borderRadius: 18,

  //   shadowColor: "#000",
  //   shadowOpacity: 0.05,
  //   shadowRadius: 10,
  //   elevation: 3,
  // },

  statValue: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.text,
  },

  statLabel: {
    fontSize: 12,
    color: colors.subText,
    marginTop: 4,
  },

  sessions: {
    marginVertical: 15,
    color: colors.subText,
    fontSize: 14,
  },

  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
});