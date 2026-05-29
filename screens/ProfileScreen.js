import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useEffect, useState } from "react";
import { auth, db } from "../services/firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { signOut } from "firebase/auth";
import { LineChart } from "react-native-chart-kit";
import { Dimensions } from "react-native";

const screenWidth = Dimensions.get("window").width;

export default function ProfileScreen() {
  const [userData, setUserData] = useState(null);
  const [goalInput, setGoalInput] = useState("");
  const [bio, setBio] = useState("");
  const [sessionsByDate, setSessionsByDate] = useState({});
  const [loading, setLoading] = useState(true);

  const userId = auth.currentUser?.uid;

  useEffect(() => {
    const loadUser = async () => {
      const docSnap = await getDoc(doc(db, "users", userId));

      if (docSnap.exists()) {
        const data = docSnap.data();
        setUserData(data);
        setBio(data.bio || "");
        setGoalInput((data.goal / 3600).toString());
        setSessionsByDate(data.sessionsByDate || {});
      }

      setLoading(false);
    };

    if (userId) loadUser();
  }, [userId]);

  const getWeeklyData = () => {
    const labels = [];
    const data = [];

    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);

      const key = d.toISOString().split("T")[0];
      const sessions = sessionsByDate[key] || [];

      const total = sessions.reduce(
        (t, s) => t + (s.end - s.start) / 3600000,
        0
      );

      labels.push(d.toLocaleDateString("en-US", { weekday: "short" }));
      data.push(Number(total.toFixed(1)));
    }

    return { labels, datasets: [{ data }] };
  };

  const updateProfile = async () => {
    if (!goalInput) return;

    await setDoc(
      doc(db, "users", userId),
      {
        goal: Number(goalInput) * 3600,
        bio,
      },
      { merge: true }
    );

    alert("Profile updated 🚀");
  };

  const handleLogout = async () => {
    await signOut(auth);
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#5B5FEF" />
      </View>
    );
  }

  const initials = userData?.name?.charAt(0)?.toUpperCase() || "U";

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ paddingBottom: 120 }}
        keyboardShouldPersistTaps="handled"
      >
        {/* PROFILE */}
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>

          <Text style={styles.name}>{userData?.name}</Text>
          <Text style={styles.email}>{userData?.email}</Text>

          <TextInput
            placeholder="Write something about yourself..."
            value={bio}
            onChangeText={setBio}
            style={styles.bioInput}
            multiline
          />
        </View>

        {/* GRAPH */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Weekly Study</Text>

          <View style={{ overflow: "hidden", borderRadius: 16 }}>
            <LineChart
              data={getWeeklyData()}
              width={screenWidth - 60} // 🔥 FIXED WIDTH
              height={180}
              chartConfig={{
                backgroundGradientFrom: "#fff",
                backgroundGradientTo: "#fff",
                decimalPlaces: 1,
                color: () => "#5B5FEF",
              }}
              bezier
              style={{
                marginLeft: -10, // 🔥 FIX overflow
              }}
            />
          </View>
        </View>

        {/* GOAL */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Daily Goal (hours)</Text>

          <TextInput
            value={goalInput}
            onChangeText={setGoalInput}
            keyboardType="numeric"
            style={styles.input}
            placeholder="e.g. 4"
          />

          <TouchableOpacity style={styles.saveBtn} onPress={updateProfile}>
            <Text style={{ color: "#fff", fontWeight: "600" }}>
              Save Changes
            </Text>
          </TouchableOpacity>
        </View>

        {/* LOGOUT */}
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={{ color: "#fff", fontWeight: "600" }}>
            Logout
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F6F7FB",
    padding: 20,
  },

  profileCard: {
    backgroundColor: "#fff",
    borderRadius: 24,
    padding: 25,
    alignItems: "center",
    marginBottom: 20,
    elevation: 3,
  },

  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#5B5FEF",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },

  avatarText: {
    color: "#fff",
    fontSize: 26,
    fontWeight: "700",
  },

  name: {
    fontSize: 22,
    fontWeight: "700",
  },

  email: {
    color: "#777",
    marginBottom: 10,
  },

  bioInput: {
    width: "100%",
    backgroundColor: "#f3f4f7",
    borderRadius: 12,
    padding: 12,
    marginTop: 10,
  },

  card: {
    backgroundColor: "#fff",
    padding: 18,
    borderRadius: 20,
    marginBottom: 20,
    elevation: 3,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 10,
  },

  input: {
    backgroundColor: "#f3f4f7",
    padding: 12,
    borderRadius: 12,
  },

  saveBtn: {
    backgroundColor: "#5B5FEF",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 12,
  },

  logoutBtn: {
    backgroundColor: "#FF4D4D",
    padding: 16,
    borderRadius: 14,
    alignItems: "center",
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});