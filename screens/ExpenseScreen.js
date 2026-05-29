import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Modal,
  TextInput,
  Dimensions,
} from "react-native";
import { useState, useEffect } from "react";
import { auth, db } from "../services/firebase";
import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  onSnapshot,
} from "firebase/firestore";

import { PieChart, BarChart } from "react-native-chart-kit";

const screenWidth = Dimensions.get("window").width;

const categories = ["Food", "Books", "Travel", "Other"];

export default function ExpenseScreen() {
  const [expenses, setExpenses] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);

  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Food");

  const userId = auth.currentUser?.uid;

  useEffect(() => {
    if (!userId) return;

    const unsub = onSnapshot(
      collection(db, "users", userId, "expenses"),
      (snapshot) => {
        let list = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        // 🔥 SORT LATEST FIRST
        list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        setExpenses(list);
      },
    );

    return unsub;
  }, [userId]);

  const resetForm = () => {
    setTitle("");
    setAmount("");
    setCategory("Food");
  };

  const addExpense = async () => {
    if (!title || !amount) return;

    await addDoc(collection(db, "users", userId, "expenses"), {
      title,
      amount: Number(amount),
      category,
      date: new Date().toISOString(),
      createdAt: new Date().toISOString(), // 🔥 IMPORTANT
    });

    resetForm();
    setModalVisible(false);
  };

  const deleteExpense = async (id) => {
    await deleteDoc(doc(db, "users", userId, "expenses", id));
  };

  const total = expenses.reduce((t, e) => t + e.amount, 0);

  const getCategoryData = () => {
    const map = {};

    expenses.forEach((e) => {
      if (!map[e.category]) map[e.category] = 0;
      map[e.category] += e.amount;
    });

    const colors = {
      Food: "#FF6B6B",
      Books: "#4ECDC4",
      Travel: "#FFD166",
      Other: "#5B5FEF",
    };

    return Object.keys(map).map((key) => ({
      name: key,
      amount: map[key],
      color: colors[key] || "#999",
      legendFontColor: "#333",
      legendFontSize: 12,
    }));
  };

  const getWeeklyData = () => {
    const days = [];
    const values = [];

    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);

      const key = d.toISOString().split("T")[0];

      const total = expenses
        .filter((e) => e.date.startsWith(key))
        .reduce((t, e) => t + e.amount, 0);

      days.push(d.toLocaleDateString("en-US", { weekday: "short" }));
      values.push(total);
    }

    return {
      labels: days,
      datasets: [{ data: values }],
    };
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={expenses}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 120 }}
        ListHeaderComponent={
          <>
            <Text style={styles.title}>Expenses</Text>

            <View style={styles.totalCard}>
              <Text style={styles.totalLabel}>Total Spent</Text>
              <Text style={styles.totalAmount}>₹ {total}</Text>
            </View>

            {expenses.length > 0 && (
              <View style={styles.chartCard}>
                <Text style={styles.chartTitle}>By Category</Text>
                <PieChart
                  data={getCategoryData()}
                  width={screenWidth - 60}
                  height={180}
                  chartConfig={{ color: () => "#000" }}
                  accessor="amount"
                  backgroundColor="transparent"
                />
              </View>
            )}

            {expenses.length > 0 && (
              <View style={styles.chartCard}>
                <Text style={styles.chartTitle}>Last 7 Days</Text>
                <BarChart
                  data={getWeeklyData()}
                  width={screenWidth - 60}
                  height={180}
                  chartConfig={{
                    backgroundGradientFrom: "#fff",
                    backgroundGradientTo: "#fff",
                    color: () => "#5B5FEF",
                  }}
                  style={{ borderRadius: 16 }}
                />
              </View>
            )}
          </>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View>
              <Text style={styles.expenseTitle}>{item.title}</Text>
              <Text style={styles.category}>{item.category}</Text>
            </View>

            <View style={{ alignItems: "flex-end" }}>
              <Text style={styles.amount}>₹ {item.amount}</Text>

              <TouchableOpacity onPress={() => deleteExpense(item.id)}>
                <Text style={styles.delete}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <Text style={styles.empty}>No expenses yet — start tracking 💸</Text>
        }
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => setModalVisible(true)}
      >
        <Text style={{ color: "#fff", fontSize: 28 }}>＋</Text>
      </TouchableOpacity>

      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>Add Expense</Text>

            <TextInput
              placeholder="Title"
              value={title}
              onChangeText={setTitle}
              style={styles.input}
            />

            <TextInput
              placeholder="Amount"
              value={amount}
              onChangeText={setAmount}
              keyboardType="numeric"
              style={styles.input}
            />

            <View style={styles.categoryRow}>
              {categories.map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[styles.catBtn, category === cat && styles.catActive]}
                  onPress={() => setCategory(cat)}
                >
                  <Text
                    style={
                      category === cat ? styles.catTextActive : styles.catText
                    }
                  >
                    {cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.buttonRow}>
              <TouchableOpacity
                style={styles.cancel}
                onPress={() => {
                  resetForm();
                  setModalVisible(false);
                }}
              >
                <Text>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.addBtn} onPress={addExpense}>
                <Text style={{ color: "#fff" }}>Add</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F6F7FB" },

  title: { fontSize: 24, fontWeight: "700", padding: 20 },

  totalCard: {
    backgroundColor: "#5B5FEF",
    marginHorizontal: 20,
    padding: 20,
    borderRadius: 20,
  },

  totalLabel: { color: "#fff", opacity: 0.8 },

  totalAmount: { color: "#fff", fontSize: 28, fontWeight: "700" },

  chartCard: {
    backgroundColor: "#fff",
    marginHorizontal: 20,
    marginTop: 20,
    padding: 15,
    borderRadius: 20,
  },

  chartTitle: { fontWeight: "600", marginBottom: 10 },

  card: {
    backgroundColor: "#fff",
    marginHorizontal: 20,
    marginTop: 10,
    padding: 15,
    borderRadius: 15,
    flexDirection: "row",
    justifyContent: "space-between",
  },

  expenseTitle: { fontWeight: "600" },

  category: { fontSize: 12, color: "#777" },

  amount: { fontWeight: "700" },

  delete: { color: "red", fontSize: 12 },

  fab: {
    position: "absolute",
    bottom: 30,
    right: 20,
    backgroundColor: "#5B5FEF",
    width: 65,
    height: 65,
    borderRadius: 32,
    justifyContent: "center",
    alignItems: "center",
  },

  overlay: {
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

  modalTitle: { fontSize: 18, marginBottom: 10 },

  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    padding: 12,
    borderRadius: 10,
    marginBottom: 10,
  },

  categoryRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: 10,
  },

  catBtn: {
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#ddd",
    marginRight: 8,
    marginBottom: 8,
  },

  catActive: { backgroundColor: "#5B5FEF" },

  catText: { color: "#333" },

  catTextActive: { color: "#fff" },

  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  cancel: { padding: 14 },

  addBtn: {
    backgroundColor: "#5B5FEF",
    padding: 14,
    borderRadius: 10,
  },

  empty: {
    textAlign: "center",
    marginTop: 50,
    color: "#999",
  },
});
