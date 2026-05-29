import { View, Text, TouchableOpacity, StyleSheet, Alert } from "react-native";
import { useState, useEffect } from "react";
import { MaterialIcons } from "@expo/vector-icons";
import Svg, { Circle } from "react-native-svg";

export default function FocusScreen({ onSessionComplete }) {

  const [pomodoroTime, setPomodoroTime] = useState(25 * 60);

  const FIXED = {
    short: 5 * 60,
    long: 15 * 60,
  };

  const [mode, setMode] = useState("pomodoro");
  const [timeLeft, setTimeLeft] = useState(pomodoroTime);
  const [isRunning, setIsRunning] = useState(false);
  const [sessions, setSessions] = useState(0);

  const radius = 100;
  const circumference = 2 * Math.PI * radius;

  // ⏱ TIMER + AUTO SWITCH
  useEffect(() => {
    let interval;

    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    }

    if (timeLeft === 0 && isRunning) {
      setIsRunning(false);

      if (mode === "pomodoro") {
        const newSessions = sessions + 1;
        setSessions(newSessions);

        if (onSessionComplete) {
          onSessionComplete(pomodoroTime);
        }

        if (newSessions % 4 === 0) {
          setMode("long");
          setTimeLeft(FIXED.long);
        } else {
          setMode("short");
          setTimeLeft(FIXED.short);
        }
      } else {
        setMode("pomodoro");
        setTimeLeft(pomodoroTime);
      }
    }

    return () => clearInterval(interval);
  }, [isRunning, timeLeft]);

  // 🔁 MODE SWITCH
  const switchMode = (newMode) => {
    setMode(newMode);

    if (newMode === "pomodoro") {
      setTimeLeft(pomodoroTime);
    } else {
      setTimeLeft(FIXED[newMode]);
    }

    setIsRunning(true);
  };

  // ▶ START / PAUSE
  const toggleTimer = () => {
    setIsRunning(!isRunning);
  };

  // 🔄 RESET
  const resetTimer = () => {
    if (mode === "pomodoro") {
      setTimeLeft(pomodoroTime);
    } else {
      setTimeLeft(FIXED[mode]);
    }
    setIsRunning(false);
  };

  // 🔥 ADJUST (ONLY POMODORO)
  const handleAdjust = () => {
    Alert.alert(
      "Adjust Pomodoro Time",
      "Select duration",
      [
        { text: "15 min", onPress: () => updateTime(15) },
        { text: "25 min", onPress: () => updateTime(25) },
        { text: "45 min", onPress: () => updateTime(45) },
        { text: "Cancel", style: "cancel" },
      ]
    );
  };

  const updateTime = (mins) => {
    const seconds = mins * 60;

    setPomodoroTime(seconds);

    if (mode === "pomodoro") {
      setTimeLeft(seconds);
    }

    setIsRunning(false);
  };

  // ⏱ FORMAT
  const formatTime = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  // 🎯 PROGRESS
  const totalTime = mode === "pomodoro" ? pomodoroTime : FIXED[mode];
  const progress = timeLeft / totalTime;
  const strokeDashoffset = circumference * progress;

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Focus Timer</Text>

      {/* MODE SWITCH */}
      <View style={styles.modeRow}>
        {["pomodoro", "short", "long"].map((m) => (
          <TouchableOpacity
            key={m}
            style={[styles.modeBtn, mode === m && styles.activeMode]}
            onPress={() => switchMode(m)}
          >
            <Text style={mode === m ? styles.activeText : styles.modeText}>
              {m === "pomodoro"
                ? "Pomodoro"
                : m === "short"
                ? "Short Break"
                : "Long Break"}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* CIRCLE */}
      <View style={styles.circleWrapper}>
        <Svg width={220} height={220}>
          <Circle
            cx="110"
            cy="110"
            r={radius}
            stroke="#EEF0F6"
            strokeWidth="12"
            fill="none"
          />

          <Circle
            cx="110"
            cy="110"
            r={radius}
            stroke="#5B5FEF"
            strokeWidth="12"
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            rotation="-90"
            origin="110,110"
          />
        </Svg>

        <View style={styles.circleContent}>
          <Text style={styles.timerText}>{formatTime(timeLeft)}</Text>
          <Text style={styles.subText}>STAY PRESENT</Text>
        </View>
      </View>

      {/* CONTROLS */}
      <View style={styles.controls}>
        <TouchableOpacity style={styles.smallBtn} onPress={resetTimer}>
          <MaterialIcons name="refresh" size={24} color="#555" />
          <Text style={styles.smallText}>Reset</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.playBtn} onPress={toggleTimer}>
          <MaterialIcons
            name={isRunning ? "pause" : "play-arrow"}
            size={40}
            color="#fff"
          />
        </TouchableOpacity>

        <TouchableOpacity style={styles.smallBtn} onPress={handleAdjust}>
          <MaterialIcons name="settings" size={24} color="#555" />
          <Text style={styles.smallText}>Adjust</Text>
        </TouchableOpacity>
      </View>

      {/* PROGRESS CARD */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Today's Focus</Text>
        <Text style={styles.cardValue}>{sessions} Sessions</Text>

        <View style={styles.progressBar}>
          <View
            style={[
              styles.progressFill,
              { width: `${Math.min((sessions / 4) * 100, 100)}%` },
            ]}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#F8F9FC",
  },

  heading: {
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 20,
  },

  modeRow: {
    flexDirection: "row",
    backgroundColor: "#EDEEF5",
    borderRadius: 20,
    padding: 5,
    marginBottom: 30,
  },

  modeBtn: {
    flex: 1,
    padding: 10,
    borderRadius: 15,
    alignItems: "center",
  },

  activeMode: {
    backgroundColor: "#5B5FEF",
    shadowColor: "#5B5FEF",
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 3,
  },

  modeText: {
    color: "#555",
  },

  activeText: {
    color: "#fff",
    fontWeight: "600",
  },

  circleWrapper: {
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 30,
    shadowColor: "#5B5FEF",
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 10,
  },

  circleContent: {
    position: "absolute",
    justifyContent: "center",
    alignItems: "center",
  },

  timerText: {
    fontSize: 48,
    fontWeight: "800",
    letterSpacing: 1,
  },

  subText: {
    color: "#888",
    marginTop: 5,
  },

  controls: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 30,
  },

  playBtn: {
    backgroundColor: "#5B5FEF",
    height: 80,
    width: 80,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#5B5FEF",
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 5,
  },

  smallBtn: {
    alignItems: "center",
  },

  smallText: {
    fontSize: 12,
    color: "#777",
  },

  card: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 20,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },

  cardTitle: {
    color: "#888",
    marginBottom: 5,
  },

  cardValue: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 10,
  },

  progressBar: {
    height: 6,
    backgroundColor: "#eee",
    borderRadius: 10,
  },

  progressFill: {
    height: "100%",
    backgroundColor: "#5B5FEF",
    borderRadius: 10,
  },
});