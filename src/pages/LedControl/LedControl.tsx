import { useState, useEffect, useRef } from "react";
import {
  Paper,
  Title,
  Text,
  Group,
  Stack,
  ActionIcon,
  Button,
  Slider,
  Badge,
  Center,
} from "@mantine/core";
import iro from "@jaames/iro";
import {
  Plus,
  Sun,
  Zap,
  X,
  Circle,
  BluetoothOff,
  Bluetooth,
} from "lucide-react";
import styles from "./LedControl.module.css";
import { ShowsList } from "./ShowList";
import type { LedAction, LedShow } from "../../types/led";
import { db } from "../../config/firebase-config";
import { useAuth } from "../../context/AuthContext";
import {
  query,
  where,
  collection,
  getDocs,
  orderBy,
  doc,
  deleteDoc,
  addDoc,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";
import { useBle } from "../../context/BleContext";

const applyBrightness = (hex: string, brightness: number) => {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const factor = brightness / 100;
  const newR = Math.round(r * factor)
    .toString(16)
    .padStart(2, "0");
  const newG = Math.round(g * factor)
    .toString(16)
    .padStart(2, "0");
  const newB = Math.round(b * factor)
    .toString(16)
    .padStart(2, "0");
  return `#${newR}${newG}${newB}`;
};

export function LedControl() {
  const [isPlaying, setIsPlaying] = useState(false);
  const { sendData, isConnected } = useBle();
  const [color, setColor] = useState("#ffffff");
  const [brightness, setBrightness] = useState(90);
  const [savedColors, setSavedColors] = useState([
    "#FF0000",
    "#00FF00",
    "#0000FF",
    "#FFFF00",
    "#FF00FF",
    "#00FFFF",
    "#FFFFFF",
  ]);
  const [isPulsing, setIsPulsing] = useState(false);

  const pickerRef = useRef<HTMLDivElement>(null);
  const iroInstance = useRef<any>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const brightnessRef = useRef(brightness);
  useEffect(() => {
    brightnessRef.current = brightness;
  }, [brightness]);

  const [isRecording, setIsRecording] = useState(false);
  const { user } = useAuth();
  const [shows, setShows] = useState<LedShow[]>([]);

  const isRecordingRef = useRef(false);
  const recordedActionsRef = useRef<LedAction[]>([]);
  const startTimeRef = useRef(0);

  useEffect(() => {
    const fetchShows = async () => {
      if (user) {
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
        }
      } else setShows([]);
    };
    fetchShows();
  }, [user]);

  useEffect(() => {
    if (pickerRef.current && !iroInstance.current) {
      iroInstance.current = iro.ColorPicker(pickerRef.current, {
        width: 250,
        color: color,
        layout: [
          { component: iro.ui.Wheel, options: { wheelLightness: false } },
        ],
      });

      iroInstance.current.on("color:change", (newColor: any) => {
        const hex = newColor.hexString;
        setColor(hex);
        updateDevice(hex, brightnessRef.current);
      });
    }
    return () => {
      if (iroInstance.current) {
        iroInstance.current.off("color:change");
        iroInstance.current = null;
      }
    };
  }, []);

  const addToRecording = (hex: string, bright: number) => {
    if (isRecordingRef.current) {
      recordedActionsRef.current.push({
        timestamp: Date.now() - startTimeRef.current,
        color: hex,
        brightness: bright,
      });
    }
  };

  const sendToEsp = async (data: string) => {
    await sendData(data);
  };

  const updateDevice = (newHex: string, newBright: number) => {
    const finalHex = applyBrightness(newHex, newBright);
    sendToEsp(finalHex);
    addToRecording(newHex, newBright);
  };

  const saveShowToCloud = async (newShow: LedShow) => {
    if (!user) return;
    try {
      await addDoc(collection(db, "shows"), {
        userId: user.uid,
        name: newShow.name,
        actions: newShow.actions,
        duration: newShow.duration,
        createdAt: serverTimestamp(),
      });
    } catch (e) {
      console.error("Error adding document: ", e);
    }
  };

  const toggleRecording = () => {
    if (isRecordingRef.current) {
      const newShow: LedShow = {
        id: Date.now().toString(),
        name: `Show ${shows.length + 1}`,
        actions: [...recordedActionsRef.current],
        duration: Date.now() - startTimeRef.current,
        createdAt: Date.now(),
      };
      setShows((prev) => [...prev, newShow]);
      saveShowToCloud(newShow);
      isRecordingRef.current = false;
      setIsRecording(false);
    } else {
      recordedActionsRef.current = [];
      startTimeRef.current = Date.now();
      isRecordingRef.current = true;
      setIsRecording(true);
    }
  };

  const playShow = (show: LedShow) => {
    if (isPlaying) return;
    setIsPlaying(true);
    show.actions.forEach((action, index) => {
      setTimeout(() => {
        setColor(action.color);
        setBrightness(action.brightness);
        if (iroInstance.current)
          iroInstance.current.color.hexString = action.color;
        updateDevice(action.color, action.brightness);
        if (index === show.actions.length - 1) {
          setIsPlaying(false);
        }
      }, action.timestamp);
    });
  };

  async function handlePulse() {
    if (timerRef.current) clearTimeout(timerRef.current);
    setIsPulsing(true);
    updateDevice(color, 100);
    timerRef.current = setTimeout(() => {
      setIsPulsing(false);
      updateDevice(color, brightness);
    }, 150);
  }

  function updatePickerColor(newColor: string) {
    setColor(newColor);
    if (iroInstance.current) iroInstance.current.color.hexString = newColor;
    updateDevice(newColor, brightness);
  }

  const deleteShow = async (id: string) => {
    await deleteDoc(doc(db, "shows", id));
    setShows((prev) => prev.filter((s) => s.id !== id));
  };

  const renameShow = async (id: string, newName: string) => {
    await updateDoc(doc(db, "shows", id), { name: newName });
    setShows((prev) =>
      prev.map((s) => (s.id === id ? { ...s, name: newName } : s)),
    );
  };

  return (
    <Center
      style={{ width: "100vw", height: "100%", backgroundColor: "#101113" }}
    >
      <Paper p="xl" className={styles.container}>
        <Stack gap="xl" align="center">
          <Group justify="center" w="100%">
            <Badge
              color={isConnected ? "green" : "red"}
              variant="light"
              leftSection={
                isConnected ? (
                  <Bluetooth size={12} />
                ) : (
                  <BluetoothOff size={12} />
                )
              }
            >
              {isConnected ? "CONNECTED" : "OFFLINE MODE"}
            </Badge>
          </Group>

          <Title order={3} c="white">
            LEDLAPOI SYSTEM
          </Title>

          <div ref={pickerRef} className={styles.wheelContainer} />

          <div className={styles.poiContainer}>
            <div
              className={`${styles.poiBall} ${isPulsing ? styles.isPulsing : ""}`}
              style={{
                backgroundColor: color,
                opacity: isPulsing ? 1 : (brightness / 100) * 0.9,
              }}
            />
            <Text fw={900} size="xs" mt="md" c="dimmed">
              {color.toUpperCase()}
            </Text>
          </div>

          <section style={{ width: "100%" }}>
            <Group justify="space-between" mb="sm">
              <Text fw={700} size="xs" c="dimmed">
                COLOR PRESETS
              </Text>
              <ActionIcon
                variant="filled"
                color="blue"
                onClick={() =>
                  !savedColors.includes(color.toUpperCase()) &&
                  setSavedColors([...savedColors, color.toUpperCase()])
                }
                radius="sm"
              >
                <Plus size={18} />
              </ActionIcon>
            </Group>

            <Group gap="md">
              {savedColors.map((c, i) => (
                <div key={i} className={styles.colorItem}>
                  <button
                    className={styles.squareBtn}
                    style={{ backgroundColor: c }}
                    onClick={() => updatePickerColor(c)}
                  />
                </div>
              ))}
            </Group>
          </section>

          <Stack gap="md" w="100%">
            <Stack gap={4}>
              <Group gap="xs">
                <Sun size={16} />
                <Text size="xs" c="dimmed">
                  IDLE POWER
                </Text>
              </Group>
              <Slider
                color="gray"
                value={brightness}
                onChange={(val) => {
                  setBrightness(val);
                  updateDevice(color, val);
                }}
                max={100}
              />
            </Stack>

            <Button
              fullWidth
              color="orange"
              size="xl"
              radius="sm"
              leftSection={<Zap size={22} />}
              onMouseDown={handlePulse}
            >
              MOMENTARY PULSE
            </Button>

            <Button
              fullWidth
              color={isRecording ? "red" : "blue"}
              onClick={toggleRecording}
              leftSection={
                isRecording ? (
                  <div className={styles.recordingDot} />
                ) : (
                  <Circle size={20} />
                )
              }
              variant={isRecording ? "filled" : "light"}
            >
              {isRecording ? "STOP RECORDING" : "START RECORDING"}
            </Button>

            <ShowsList
              shows={shows}
              onPlay={isPlaying ? () => {} : playShow}
              onDelete={deleteShow}
              onRename={renameShow}
              isPlaying={isPlaying}
            />
          </Stack>
        </Stack>
      </Paper>
    </Center>
  );
}
