import {
  Container,
  Title,
  Stack,
  Loader,
  Center,
  Text,
  Paper,
} from "@mantine/core";
import { useEffect, useState } from "react";
import { db } from "../../config/firebase-config";
import { useAuth } from "../../context/AuthContext";
import {
  collection,
  query,
  where,
  orderBy,
  getDocs,
  deleteDoc,
  doc,
  updateDoc,
} from "firebase/firestore";
import { ShowsList } from "../../pages/LedControl/ShowList"; // שימוש ברכיב הקיים שלך
import type { LedShow } from "../../types/led";

export function ShowsPage() {
  const { user } = useAuth();
  const [shows, setShows] = useState<LedShow[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchShows = async () => {
    if (!user) return;
    try {
      const q = query(
        collection(db, "shows"),
        where("userId", "==", user.uid),
        orderBy("createdAt", "desc"),
      );
      const querySnapshot = await getDocs(q);
      const loadedShows = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as LedShow[];
      setShows(loadedShows);
    } catch (e) {
      console.error("Error fetching shows: ", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShows();
  }, [user]);

  const handleDelete = async (id: string) => {
    await deleteDoc(doc(db, "shows", id));
    setShows((prev) => prev.filter((s) => s.id !== id));
  };

  const handleRename = async (id: string, newName: string) => {
    await updateDoc(doc(db, "shows", id), { name: newName });
    setShows((prev) =>
      prev.map((s) => (s.id === id ? { ...s, name: newName } : s)),
    );
  };

  return (
    <Container size="sm" py={50}>
      <Stack gap="xl">
        <Title order={1} c="white">
          Your Saved Shows
        </Title>

        {loading ? (
          <Center py="xl">
            <Loader color="blue" />
          </Center>
        ) : (
          <Paper
            p="md"
            withBorder
            radius="md"
            style={{ backgroundColor: "rgba(255,255,255,0.02)" }}
          >
            <ShowsList
              shows={shows}
              onPlay={(show) => console.log("Play from page:", show)} // כאן אפשר להוסיף לוגיקה לניווט חזרה ל-Control
              onDelete={handleDelete}
              onRename={handleRename}
            />
          </Paper>
        )}
      </Stack>
    </Container>
  );
}
