import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { colors, radius } from '../constants/theme';

export default function ActionCard({ title, onPress }) {

  const icons = {
    Study: "menu-book",
    Tracker: "insights",
    Reminder: "notifications",
    Expense: "account-balance-wallet",
    Focus: "timer",
    Reports: "bar-chart",
  };

  const subtitles = {
    Study: "Resources",
    Tracker: "Attendance",
    Reminder: "Tasks",
    Expense: "Fees & Books",
    Focus: "Pomodoro",
    Reports: "Performance",
  };

  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>

      {/* ICON */}
      <View style={styles.iconContainer}>
        <MaterialIcons
          name={icons[title] || "apps"}
          size={22}
          color={colors.primary}
        />
      </View>

      {/* TITLE */}
      <Text style={styles.title}>{title}</Text>

      {/* SUBTITLE */}
      <Text style={styles.subtitle}>
        {subtitles[title] || ""}
      </Text>

    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '48%',
    backgroundColor: colors.card,
    padding: 18,
    borderRadius: radius.lg,
    marginBottom: 15,

    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 15,
    elevation: 3,
  },

  iconContainer: {
    width: 45,
    height: 45,
    borderRadius: 20,
    backgroundColor: 'rgba(74,75,215,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },

  title: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },

  subtitle: {
    fontSize: 12,
    color: colors.subText,
    marginTop: 4,
  },
});