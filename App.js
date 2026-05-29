import { useState, useEffect } from "react";
import { View, Text, ActivityIndicator } from "react-native";

import { db, auth } from "./services/firebase";

import {
  doc,
  setDoc,
  onSnapshot,
} from "firebase/firestore";

import { onAuthStateChanged } from "firebase/auth";

import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import DashboardScreen from "./screens/DashboardScreen";
import StudyScreen from "./screens/StudyScreen";
import ExpenseScreen from "./screens/ExpenseScreen";
import ReminderScreen from "./screens/ReminderScreen";
import LoginScreen from "./screens/LoginScreen";
import SignupScreen from "./screens/SignupScreen";
import FocusScreen from "./screens/FocusScreen";
import ReportsScreen from "./screens/ReportsScreen";
import TrackerScreen from "./screens/TrackerScreen";
import ProfileScreen from "./screens/ProfileScreen";

const Stack = createNativeStackNavigator();

export default function App() {
  const [user, setUser] = useState(null);

  const [isStudying, setIsStudying] = useState(false);
  const [startTime, setStartTime] = useState(null);
  const [currentTime, setCurrentTime] = useState(0);

  const [sessionsByDate, setSessionsByDate] = useState({});
  const [studyData, setStudyData] = useState({});
  const [goal, setGoal] = useState(8 * 60 * 60);

  const [loading, setLoading] = useState(true);

  const today = new Date().toISOString().split("T")[0];

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!user) return;

    setLoading(true);

    const unsub = onSnapshot(
      doc(db, "users", user.uid),
      (docSnap) => {
        try {
          if (docSnap.exists()) {
            const data = docSnap.data();

            setSessionsByDate(data.sessionsByDate || {});
            setStudyData(data.study || {});
            setGoal(data.goal || 8 * 60 * 60);
          }
        } catch (err) {
          console.log("Snapshot Error:", err);
        }

        setLoading(false);
      },
      (error) => {
        console.log("Firestore Error:", error);

        setLoading(false);
      }
    );

    return unsub;
  }, [user]);

  /*
  SAVE DATA TO FIREBASE
  */

  useEffect(() => {
    const saveData = async () => {
      try {
        if (!auth.currentUser) return;

        if (loading) return;

        const userId = auth.currentUser.uid;

        await setDoc(
          doc(db, "users", userId),
          {
            sessionsByDate,
            study: studyData,
            goal,
          },
          { merge: true }
        );
      } catch (err) {
        console.log("Save Error:", err);
      }
    };

    saveData();
  }, [sessionsByDate, studyData, goal]);

  /*
  LIVE TIMER
  */

  useEffect(() => {
    let interval;

    if (isStudying) {
      interval = setInterval(() => {
        const now = Date.now();
        setCurrentTime(Math.floor((now - startTime) / 1000));
      }, 1000);
    }

    return () => clearInterval(interval);
  }, [isStudying, startTime]);

  /*
  CHECK IN
  */

  const handleCheckIn = () => {
    setStartTime(Date.now());
    setIsStudying(true);
  };

  /*
  CHECK OUT
  */

  const handleCheckOut = () => {
    const newSession = {
      start: startTime,
      end: Date.now(),
    };

    const todaySessions = sessionsByDate[today] || [];

    setSessionsByDate({
      ...sessionsByDate,
      [today]: [...todaySessions, newSession],
    });

    setIsStudying(false);
    setStartTime(null);
    setCurrentTime(0);
  };

  /*
  TODAY DATA
  */

  const todaySessions = sessionsByDate[today] || [];

  const totalTime =
    todaySessions.reduce(
      (t, s) => t + Math.floor((s.end - s.start) / 1000),
      0
    ) + currentTime;

  const progress = Math.min((totalTime / goal) * 100, 100);

  /*
  FORMAT TIME
  */

  const formatTime = (seconds) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);

    return `${h}h ${m}m`;
  };

  /*
  FOCUS SESSION
  */

  const handleFocusSessionComplete = (durationInSeconds) => {
    const newSession = {
      start: Date.now() - durationInSeconds * 1000,
      end: Date.now(),
    };

    const todaySessions = sessionsByDate[today] || [];

    setSessionsByDate({
      ...sessionsByDate,
      [today]: [...todaySessions, newSession],
    });
  };

  /*
  LOADING SCREEN
  */

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "#F6F7FB",
        }}
      >
        <Text
          style={{
            fontSize: 30,
            fontWeight: "800",
            color: "#5B5FEF",
            letterSpacing: 1,
          }}
        >
          EDUVAULT
        </Text>

        <ActivityIndicator
          size="large"
          color="#5B5FEF"
          style={{ marginTop: 25 }}
        />

        <Text
          style={{
            marginTop: 15,
            color: "#777",
            fontSize: 15,
          }}
        >
          Preparing your workspace...
        </Text>
      </View>
    );
  }

  /*
  MAIN APP
  */

  return (
    <NavigationContainer>
      <Stack.Navigator>
        {user ? (
          <>
            <Stack.Screen name="Dashboard">
              {(props) => (
                <DashboardScreen
                  {...props}
                  totalTime={totalTime}
                  goal={goal}
                  setGoal={setGoal}
                  progress={progress}
                  isStudying={isStudying}
                  handleCheckIn={handleCheckIn}
                  handleCheckOut={handleCheckOut}
                  formatTime={formatTime}
                  sessionsCount={todaySessions.length}
                />
              )}
            </Stack.Screen>

            <Stack.Screen name="Study">
              {(props) => (
                <StudyScreen
                  {...props}
                  studyData={studyData}
                  setStudyData={setStudyData}
                />
              )}
            </Stack.Screen>

            <Stack.Screen name="Focus">
              {(props) => (
                <FocusScreen
                  {...props}
                  onSessionComplete={handleFocusSessionComplete}
                />
              )}
            </Stack.Screen>

            <Stack.Screen name="Reports">
              {(props) => (
                <ReportsScreen
                  {...props}
                  totalTime={totalTime}
                  sessionsByDate={sessionsByDate}
                  studyData={studyData}
                />
              )}
            </Stack.Screen>

            <Stack.Screen name="Tracker">
              {(props) => (
                <TrackerScreen
                  sessionsByDate={sessionsByDate}
                  formatTime={formatTime}
                  goal={goal}
                  setGoal={setGoal}
                />
              )}
            </Stack.Screen>

            <Stack.Screen
              name="Expense"
              component={ExpenseScreen}
            />

            <Stack.Screen
              name="Profile"
              component={ProfileScreen}
            />

            <Stack.Screen
              name="Reminder"
              component={ReminderScreen}
            />
          </>
        ) : (
          <>
            <Stack.Screen
              name="Login"
              component={LoginScreen}
            />

            <Stack.Screen
              name="Signup"
              component={SignupScreen}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}