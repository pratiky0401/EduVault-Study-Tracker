import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Modal,
  Platform,
} from "react-native";
import { useState, useEffect } from "react";
import { Picker } from "@react-native-picker/picker";
import DateTimePicker from "@react-native-community/datetimepicker";

import * as Notifications from "expo-notifications";

import { db, auth } from "../services/firebase";
import {
  collection,
  addDoc,
  onSnapshot,
  deleteDoc,
  doc,
  updateDoc,
} from "firebase/firestore";

export default function ReminderScreen() {
  const [reminders, setReminders] = useState([]);
  const [activeTab, setActiveTab] = useState("pending");
  const [modalVisible, setModalVisible] = useState(false);

  const [showDate, setShowDate] = useState(false);
  const [showTime, setShowTime] = useState(false);

  const [form, setForm] = useState({
    title: "",
    description: "",
    date: new Date(),
    time: new Date(),
    priority: "High",
  });

  const userId = auth.currentUser?.uid;

  // 🔥 SAFE NOTIFICATION SETUP (no crash in Expo Go)
  useEffect(() => {
    if (Platform.OS !== "web") {
      Notifications.requestPermissionsAsync();
    }
  }, []);

  // 🔥 LOAD DATA
  useEffect(() => {
    if (!userId) return;

    const ref = collection(db, "users", userId, "reminders");

    const unsubscribe = onSnapshot(ref, (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        date: new Date(doc.data().date),
        time: new Date(doc.data().time),
      }));

      setReminders(data);
    });

    return unsubscribe;
  }, [userId]);

  // 🔔 SAFE NOTIFICATION (won’t crash Expo Go)
  const scheduleNotification = async (title, date, time) => {
    try {
      const trigger = new Date(date);
      trigger.setHours(time.getHours());
      trigger.setMinutes(time.getMinutes());

      await Notifications.scheduleNotificationAsync({
        content: {
          title: "Reminder 🔔",
          body: title,
        },
        trigger,
      });
    } catch (err) {
      console.log("Notification skipped (Expo Go)");
    }
  };

  // ➕ ADD
  const addReminder = async () => {
    if (!form.title) return;

    await addDoc(collection(db, "users", userId, "reminders"), {
      ...form,
      date: form.date.toISOString(),
      time: form.time.toISOString(),
      completed: false,
    });

    await scheduleNotification(form.title, form.date, form.time);

    // ✅ FIX: CLOSE MODAL FIRST
    setModalVisible(false);

    // ✅ RESET FORM AFTER
    setTimeout(() => {
      setForm({
        title: "",
        description: "",
        date: new Date(),
        time: new Date(),
        priority: "High",
      });
    }, 100);
  };

  const toggleComplete = async (item) => {
    await updateDoc(doc(db, "users", userId, "reminders", item.id), {
      completed: !item.completed,
    });
  };

  const deleteReminder = async (id) => {
    await deleteDoc(doc(db, "users", userId, "reminders", id));
  };

  const pending = reminders.filter((r) => !r.completed);
  const completed = reminders.filter((r) => r.completed);

  const renderItem = ({ item }) => (
    <View
      style={[
        styles.card,
        item.completed && { backgroundColor: "#E8F5E9" },
      ]}
    >
      <TouchableOpacity onPress={() => toggleComplete(item)}>
        <Text style={{ fontSize: 18 }}>
          {item.completed ? "✅" : "⬜"}
        </Text>
      </TouchableOpacity>

      <View style={{ flex: 1, marginLeft: 10 }}>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.sub}>
          {item.date.toDateString()} •{" "}
          {item.time.toLocaleTimeString()}
        </Text>
        <Text style={styles.priority}>{item.priority}</Text>
      </View>

      {item.completed && (
        <TouchableOpacity onPress={() => deleteReminder(item.id)}>
          <Text style={{ fontSize: 18 }}>🗑</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.header}>
        {activeTab === "pending"
          ? "Pending Reminders"
          : "Completed Reminders"}
      </Text>

      <FlatList
        data={activeTab === "pending" ? pending : completed}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 20 }}
        renderItem={renderItem}
        ListEmptyComponent={
          <Text style={styles.empty}>
            No {activeTab} reminders 🚀
          </Text>
        }
      />

      {/* NAV */}
      <View style={styles.bottomNav}>
        <TouchableOpacity onPress={() => setActiveTab("pending")}>
          <Text style={activeTab === "pending" ? styles.activeTab : styles.tab}>
            Pending
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.fab}
          onPress={() => setModalVisible(true)}
        >
          <Text style={{ color: "#fff", fontSize: 28 }}>＋</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => setActiveTab("completed")}>
          <Text style={activeTab === "completed" ? styles.activeTab : styles.tab}>
            Completed
          </Text>
        </TouchableOpacity>
      </View>

      {/* MODAL */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modal}>
            <View style={styles.handle} />

            <TextInput
              placeholder="Reminder Title"
              style={styles.input}
              value={form.title}
              onChangeText={(t) => setForm({ ...form, title: t })}
            />

            <TextInput
              placeholder="Description"
              style={styles.input}
              value={form.description}
              onChangeText={(t) =>
                setForm({ ...form, description: t })
              }
            />

            <TouchableOpacity
              style={styles.rowInput}
              onPress={() => setShowDate(true)}
            >
              <Text>{form.date.toDateString()}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.rowInput}
              onPress={() => setShowTime(true)}
            >
              <Text>{form.time.toLocaleTimeString()}</Text>
            </TouchableOpacity>

            <View style={styles.picker}>
              <Picker
                selectedValue={form.priority}
                onValueChange={(v) =>
                  setForm({ ...form, priority: v })
                }
              >
                <Picker.Item label="Low" value="Low" />
                <Picker.Item label="Medium" value="Medium" />
                <Picker.Item label="High" value="High" />
              </Picker>
            </View>

            <View style={styles.buttonRow}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setModalVisible(false)}
              >
                <Text style={{ color: "#5B5FEF" }}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.addBtn} onPress={addReminder}>
                <Text style={{ color: "#fff" }}>Add</Text>
              </TouchableOpacity>
            </View>

            {showDate && (
              <DateTimePicker
                value={form.date}
                mode="date"
                onChange={(e, d) => {
                  setShowDate(false);
                  if (d) setForm({ ...form, date: d });
                }}
              />
            )}

            {showTime && (
              <DateTimePicker
                value={form.time}
                mode="time"
                onChange={(e, t) => {
                  setShowTime(false);
                  if (t) setForm({ ...form, time: t });
                }}
              />
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F6F7FB" },

  header: {
    fontSize: 22,
    fontWeight: "700",
    padding: 20,
  },

  card: {
    flexDirection: "row",
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 15,
    marginBottom: 10,
    alignItems: "center",
  },

  title: { fontSize: 16, fontWeight: "600" },
  sub: { color: "#777", fontSize: 12 },
  priority: { color: "#5B5FEF", fontSize: 12 },

  bottomNav: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    padding: 15,
    backgroundColor: "#fff",
  },

  tab: { color: "#888" },
  activeTab: { color: "#5B5FEF", fontWeight: "600" },

  fab: {
    backgroundColor: "#5B5FEF",
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
  },

  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.3)",
  },

  modal: {
    backgroundColor: "#fff",
    padding: 20,
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
  },

  handle: {
    width: 40,
    height: 5,
    backgroundColor: "#ccc",
    alignSelf: "center",
    borderRadius: 10,
    marginBottom: 10,
  },

  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    padding: 12,
    borderRadius: 12,
    marginBottom: 10,
  },

  rowInput: {
    borderWidth: 1,
    borderColor: "#ddd",
    padding: 12,
    borderRadius: 12,
    marginBottom: 10,
  },

  picker: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 12,
    marginBottom: 10,
  },

  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  cancelBtn: {
    borderWidth: 1,
    borderColor: "#5B5FEF",
    padding: 14,
    borderRadius: 12,
    width: "48%",
    alignItems: "center",
  },

  addBtn: {
    backgroundColor: "#5B5FEF",
    padding: 14,
    borderRadius: 12,
    width: "48%",
    alignItems: "center",
  },

  empty: {
    textAlign: "center",
    marginTop: 50,
    color: "#999",
  },
});