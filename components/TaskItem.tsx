import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { LoadingOverlay } from '@/components/LoadingOverlay';
import { Colors } from '@/constants/colors';
import { Task } from '@/types/task';

type Props = {
  task: Task;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
};

export function TaskItem({ task, onToggle, onDelete }: Props) {
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    setDeleting(true);
    await new Promise((resolve) => setTimeout(resolve, 800));
    onDelete(task.id);
    setDeleting(false);
    Alert.alert('Success', 'Task deleted successfully!');
  };

  const confirmDelete = () => {
    Alert.alert('Delete Task', 'Are you sure you want to delete this task?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: handleDelete },
    ]);
  };

  return (
    <>
      <Pressable
        style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
        onPress={() => router.push({ pathname: '/task/[id]', params: { id: task.id } })}>
        <Pressable
          style={[styles.checkbox, task.completed && styles.checkboxDone]}
          onPress={() => onToggle(task.id)}>
          {task.completed && <Text style={styles.checkmark}>✓</Text>}
        </Pressable>
        <View style={styles.content}>
          <Text style={[styles.title, task.completed && styles.titleDone]} numberOfLines={1}>
            {task.title}
          </Text>
          <Text style={styles.description} numberOfLines={1}>
            {task.description}
          </Text>
          <Text style={styles.date}>{new Date(task.createdAt).toLocaleDateString()}</Text>
        </View>
        <Pressable style={styles.deleteBtn} onPress={confirmDelete} hitSlop={8} disabled={deleting}>
          <Ionicons name="trash-outline" size={22} color={Colors.textMuted} />
        </Pressable>
      </Pressable>
      <LoadingOverlay visible={deleting} message="Deleting task..." />
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    padding: 16,
    borderRadius: 18,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  cardPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  checkboxDone: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  checkmark: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 3,
  },
  titleDone: {
    textDecorationLine: 'line-through',
    color: Colors.textMuted,
  },
  description: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  date: {
    fontSize: 11,
    color: Colors.textMuted,
  },
  deleteBtn: {
    padding: 6,
    marginLeft: 4,
  },
});
