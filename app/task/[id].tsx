import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Colors } from '@/constants/colors';
import { useTasks } from '@/context/TasksContext';
import { LoadingOverlay } from '@/components/LoadingOverlay';
import { ApiTodo, ApiUser } from '@/types/task';

export default function TaskDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getTask, toggleTask, deleteTask } = useTasks();
  const task = getTask(id);

  const [apiLoading, setApiLoading] = useState(false);
  const [apiTodo, setApiTodo] = useState<ApiTodo | null>(null);
  const [apiUser, setApiUser] = useState<ApiUser | null>(null);
  const [deleting, setDeleting] = useState(false);

  const apiId = task?.apiId ?? (task && /^\d+$/.test(task.id) ? Number(task.id) : null);

  useEffect(() => {
    if (!apiId) return;

    setApiLoading(true);
    fetch(`https://jsonplaceholder.typicode.com/todos/${apiId}`)
      .then((res) => res.json())
      .then((todo: ApiTodo) => {
        setApiTodo(todo);
        return fetch(`https://jsonplaceholder.typicode.com/users/${todo.userId}`);
      })
      .then((res) => res?.json())
      .then((user: ApiUser) => setApiUser(user))
      .catch(() => {})
      .finally(() => setApiLoading(false));
  }, [apiId]);

  if (!task) {
    return (
      <View style={styles.center}>
        <Text style={styles.notFound}>Task not found</Text>
        <Pressable style={styles.backLink} onPress={() => router.back()}>
          <Text style={styles.backLinkText}>Go back</Text>
        </Pressable>
      </View>
    );
  }

  const handleDelete = async () => {
    setDeleting(true);
    await new Promise((resolve) => setTimeout(resolve, 800));
    deleteTask(task.id);
    setDeleting(false);
    Alert.alert('Success', 'Task deleted successfully!', [
      { text: 'OK', onPress: () => router.back() },
    ]);
  };

  const confirmDelete = () => {
    Alert.alert('Delete Task', 'Are you sure you want to delete this task?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: handleDelete },
    ]);
  };

  return (
    <>
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.status}>{task.completed ? 'Completed' : 'Pending'}</Text>
      <Text style={styles.title}>{task.title}</Text>

      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Description</Text>
        <Text style={styles.sectionValue}>{task.description}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Created</Text>
        <Text style={styles.sectionValue}>{new Date(task.createdAt).toLocaleString()}</Text>
      </View>

      {apiId ? (
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>API Information</Text>
          {apiLoading ? (
            <View style={styles.apiLoading}>
              <ActivityIndicator size="small" color={Colors.textMuted} />
              <Text style={styles.apiLoadingText}>Loading from API...</Text>
            </View>
          ) : apiTodo ? (
            <>
              <View style={styles.infoRow}>
                <Text style={styles.infoKey}>API ID</Text>
                <Text style={styles.infoValue}>{apiTodo.id}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoKey}>User ID</Text>
                <Text style={styles.infoValue}>{apiTodo.userId}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoKey}>API Status</Text>
                <Text style={styles.infoValue}>{apiTodo.completed ? 'Completed' : 'Pending'}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoKey}>API Title</Text>
                <Text style={styles.infoValue}>{apiTodo.title}</Text>
              </View>
              {apiUser ? (
                <>
                  <View style={styles.divider} />
                  <View style={styles.infoRow}>
                    <Text style={styles.infoKey}>Assigned To</Text>
                    <Text style={styles.infoValue}>{apiUser.name}</Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoKey}>Email</Text>
                    <Text style={styles.infoValue}>{apiUser.email}</Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoKey}>Phone</Text>
                    <Text style={styles.infoValue}>{apiUser.phone}</Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoKey}>Company</Text>
                    <Text style={styles.infoValue}>{apiUser.company.name}</Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoKey}>Website</Text>
                    <Text style={styles.infoValue}>{apiUser.website}</Text>
                  </View>
                </>
              ) : null}
            </>
          ) : (
            <Text style={styles.sectionValue}>Could not load API data</Text>
          )}
        </View>
      ) : (
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Source</Text>
          <Text style={styles.sectionValue}>Created locally on this device</Text>
        </View>
      )}

      <Pressable
        style={({ pressed }) => [styles.toggleBtn, pressed && styles.toggleBtnPressed]}
        onPress={() => toggleTask(task.id)}>
        <Text style={styles.toggleText}>
          {task.completed ? 'Mark as Pending' : 'Mark as Completed'}
        </Text>
      </Pressable>

      <Pressable
        style={({ pressed }) => [styles.deleteBtn, pressed && styles.deleteBtnPressed]}
        onPress={confirmDelete}
        disabled={deleting}>
        <Text style={styles.deleteText}>Delete Task</Text>
      </Pressable>
    </ScrollView>
    <LoadingOverlay visible={deleting} message="Deleting task..." />
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: 24,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.background,
  },
  notFound: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  backLink: {
    marginTop: 20,
    padding: 12,
  },
  backLinkText: {
    color: Colors.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  status: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 8,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: Colors.text,
    marginBottom: 24,
    lineHeight: 34,
  },
  section: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  sectionValue: {
    fontSize: 15,
    color: Colors.text,
    lineHeight: 22,
  },
  apiLoading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
  },
  apiLoadingText: {
    fontSize: 14,
    color: Colors.textMuted,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    gap: 16,
  },
  infoKey: {
    fontSize: 14,
    color: Colors.textSecondary,
    flex: 1,
  },
  infoValue: {
    fontSize: 14,
    color: Colors.text,
    fontWeight: '600',
    flex: 1,
    textAlign: 'right',
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: 8,
  },
  toggleBtn: {
    backgroundColor: Colors.primary,
    padding: 18,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 12,
  },
  toggleBtnPressed: {
    backgroundColor: Colors.primaryDark,
  },
  toggleText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  deleteBtn: {
    backgroundColor: Colors.surface,
    padding: 18,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  deleteBtnPressed: {
    opacity: 0.7,
  },
  deleteText: {
    color: Colors.textSecondary,
    fontSize: 16,
    fontWeight: '600',
  },
});
