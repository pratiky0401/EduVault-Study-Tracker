import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
} from "react-native";
import { useState } from "react";
import { MaterialIcons } from "@expo/vector-icons";
import { auth, db } from "../services/firebase";
import { doc, setDoc } from "firebase/firestore";

export default function StudyScreen({ studyData, setStudyData }) {
  const [subject, setSubject] = useState("");
  const [topic, setTopic] = useState("");
  const [editing, setEditing] = useState(null);

  const normalizeSubject = (subj) =>
    subj.trim().charAt(0).toUpperCase() + subj.trim().slice(1).toLowerCase();

  const addOrUpdateTopic = () => {
    if (!subject || !topic) return;

    const cleanSubject = normalizeSubject(subject);

    const updated = JSON.parse(JSON.stringify(studyData));

    if (!updated[cleanSubject]) {
      updated[cleanSubject] = [];
    }

    if (editing) {
      const { subj, index } = editing;
      updated[subj][index].title = topic;
      setEditing(null);
    } else {
      updated[cleanSubject].push({
        title: topic,
        done: false,
      });
    }

    setStudyData(updated);
    setSubject("");
    setTopic("");
  };

  const toggleDone = (subj, index) => {
    const updated = JSON.parse(JSON.stringify(studyData));
    updated[subj][index].done = !updated[subj][index].done;
    setStudyData(updated);
  };

  const deleteTask = async (subj, index) => {
    Alert.alert("Delete Task", "Are you sure?", [
      { text: "Cancel" },
      {
        text: "Delete",
        onPress: async () => {
          const updated = JSON.parse(JSON.stringify(studyData));

          updated[subj].splice(index, 1);

          if (updated[subj].length === 0) {
            delete updated[subj];
          }

          // 🔥 UPDATE LOCAL STATE
          setStudyData(updated);

          // 🔥 UPDATE FIREBASE IMMEDIATELY
          const userId = auth.currentUser?.uid;

          await setDoc(
            doc(db, "users", userId),
            {
              study: updated,
            },
            { merge: true },
          );
        },
      },
    ]);
  };

  const startEdit = (subj, index) => {
    setSubject(subj);
    setTopic(studyData[subj][index].title);
    setEditing({ subj, index });
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 100 }}
    >
      <Text style={styles.heading}>Study Planner</Text>
      <Text style={styles.subHeading}>Design your academic sanctuary ✨</Text>

      <View style={styles.inputCard}>
        <Text style={styles.label}>SUBJECT</Text>
        <TextInput
          placeholder="e.g. Math"
          value={subject}
          onChangeText={setSubject}
          style={styles.input}
        />

        <Text style={styles.label}>TOPIC</Text>
        <TextInput
          placeholder="e.g. Integration"
          value={topic}
          onChangeText={setTopic}
          style={styles.input}
        />

        <TouchableOpacity style={styles.addBtn} onPress={addOrUpdateTopic}>
          <Text style={styles.addText}>
            {editing ? "Update Task" : "+ Add Task"}
          </Text>
        </TouchableOpacity>
      </View>

      {Object.keys(studyData).map((subj) => {
        const tasks = studyData[subj];
        const completed = tasks.filter((t) => t.done).length;
        const total = tasks.length;
        const progress = total === 0 ? 0 : (completed / total) * 100;

        return (
          <View key={subj} style={styles.subjectCard}>
            <View style={styles.subjectHeader}>
              <View>
                <Text style={styles.subjectTitle}>{subj}</Text>
                <Text style={styles.progressText}>
                  {completed}/{total} completed
                </Text>
              </View>

              <Text style={styles.tag}>
                {progress === 100 ? "DONE" : "IN PROGRESS"}
              </Text>
            </View>

            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${progress}%` }]} />
            </View>

            {tasks.map((t, i) => (
              <TouchableOpacity
                key={i}
                style={styles.taskRow}
                onPress={() => toggleDone(subj, i)}
                onLongPress={() => deleteTask(subj, i)}
              >
                <MaterialIcons
                  name={t.done ? "check-circle" : "radio-button-unchecked"}
                  size={22}
                  color={t.done ? "#4A4BD7" : "#bbb"}
                />

                <Text style={[styles.taskText, t.done && styles.taskDone]}>
                  {t.title}
                </Text>

                <TouchableOpacity onPress={() => startEdit(subj, i)}>
                  <MaterialIcons name="edit" size={18} color="#888" />
                </TouchableOpacity>
              </TouchableOpacity>
            ))}
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f6fa",
    padding: 20,
  },

  heading: {
    fontSize: 26,
    fontWeight: "700",
  },

  subHeading: {
    color: "#666",
    marginBottom: 20,
  },

  inputCard: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 20,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 15,
    elevation: 3,
  },

  label: {
    fontSize: 12,
    color: "#888",
    marginBottom: 5,
  },

  input: {
    backgroundColor: "#f1f3f6",
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
  },

  addBtn: {
    backgroundColor: "#4A4BD7",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
  },

  addText: {
    color: "#fff",
    fontWeight: "600",
  },

  subjectCard: {
    backgroundColor: "#fff",
    padding: 18,
    borderRadius: 18,
    marginBottom: 15,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 15,
    elevation: 3,
  },

  subjectHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },

  subjectTitle: {
    fontSize: 18,
    fontWeight: "600",
  },

  progressText: {
    fontSize: 12,
    color: "#888",
  },

  tag: {
    fontSize: 10,
    backgroundColor: "#EDEBFF",
    color: "#4A4BD7",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },

  progressBar: {
    height: 6,
    backgroundColor: "#eee",
    borderRadius: 10,
    overflow: "hidden",
    marginBottom: 10,
  },

  progressFill: {
    height: "100%",
    backgroundColor: "#4A4BD7",
  },

  taskRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },

  taskText: {
    flex: 1,
    marginLeft: 10,
    fontSize: 15,
  },

  taskDone: {
    textDecorationLine: "line-through",
    opacity: 0.5,
  },
});
