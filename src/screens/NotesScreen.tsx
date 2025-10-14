// src/screens/NotesScreen.tsx
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
} from "react-native";
import NoteItem from "../components/NoteItem";
import NoteInput from "../components/NoteInput";
import AsyncStorage from "@react-native-async-storage/async-storage";

export interface Note {
  id: string;
  content: string;
  createdAt: string;
  updatedAt?: string;
}

const STORAGE_KEY = "@notes_app_notes_v1";

const initialNotes: Note[] = [
  { id: "1", content: "Learn React Native", createdAt: new Date().toISOString() },
  { id: "2", content: "Complete the tutorial", createdAt: new Date().toISOString() },
];

export default function NotesScreen() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [noteText, setNoteText] = useState("");
  const [editingNote, setEditingNote] = useState<Note | null>(null);

  // Load notes from AsyncStorage on mount
  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          setNotes(JSON.parse(raw));
        } else {
          // seed initial notes only if storage empty
          setNotes(initialNotes);
        }
      } catch (e) {
        console.warn("Failed to load notes:", e);
        setNotes(initialNotes);
      }
    })();
  }, []);

  // Persist notes whenever they change
  useEffect(() => {
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(notes)).catch((e) =>
      console.warn("Failed to save notes:", e)
    );
  }, [notes]);

  const saveNote = () => {
    if (noteText.trim() === "") return;

    if (editingNote) {
      setNotes((prev) =>
        prev.map((n) =>
          n.id === editingNote.id ? { ...n, content: noteText, updatedAt: new Date().toISOString() } : n
        )
      );
      setEditingNote(null);
    } else {
      const newNote: Note = {
        id: Date.now().toString(),
        content: noteText,
        createdAt: new Date().toISOString(),
      };
      setNotes((prev) => [newNote, ...prev]);
    }

    setNoteText("");
    setModalVisible(false);
  };

  const deleteNote = (id: string) => {
    Alert.alert("Delete", "Are you sure you want to delete this note?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => setNotes((prev) => prev.filter((n) => n.id !== id)),
      },
    ]);
  };

  const editNote = (note: Note) => {
    setEditingNote(note);
    setNoteText(note.content);
    setModalVisible(true);
  };

  const closeModal = () => {
    setModalVisible(false);
    setNoteText("");
    setEditingNote(null);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Notes</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => {
            setEditingNote(null);
            setNoteText("");
            setModalVisible(true);
          }}
        >
          <Text style={styles.addButtonText}>+</Text>
        </TouchableOpacity>
      </View>

      {notes.length > 0 ? (
        <FlatList
          data={notes}
          renderItem={({ item }) => <NoteItem note={item} onEdit={editNote} onDelete={deleteNote} />}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.notesList}
        />
      ) : (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No notes yet. Create one!</Text>
        </View>
      )}

      <NoteInput
        visible={modalVisible}
        onClose={closeModal}
        onSave={saveNote}
        noteText={noteText}
        setNoteText={setNoteText}
        isEditing={!!editingNote}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f5f5f5" },
  header: {
    height: 100,
    backgroundColor: "#3498db",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    paddingBottom: 15,
    paddingHorizontal: 20,
  },
  headerTitle: { color: "white", fontSize: 24, fontWeight: "bold" },
  addButton: { width: 36, height: 36, borderRadius: 18, backgroundColor: "white", justifyContent: "center", alignItems: "center" },
  addButtonText: { fontSize: 24, color: "#3498db", fontWeight: "bold", marginTop: -2 },
  notesList: { padding: 15 },
  emptyContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  emptyText: { fontSize: 18, color: "#7f8c8d" },
});
