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
} from "@mantine/core";
import iro from "@jaames/iro";
import { Plus, Sun, Zap, X, Circle } from "lucide-react";
import styles from "./LedControl.module.css";
import { BleConnector } from "../BleConnector/BleConnector";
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
  const bleCharacteristicRef = useRef<any>(null);
  const brightnessRef = useRef(brightness);
  useEffect(() => {
    brightnessRef.current = brightness;
  }, [brightness]);

  //const [recordedActions, setRecordedActions] = useState<LedAction[]>([]);
  //const [recordingStartTime, setRecordingStartTime] = useState(0);

  const [isRecording, setIsRecording] = useState(false);
  const { user } = useAuth();
  const [shows, setShows] = useState<LedShow[]>([]);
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

  const isRecordingRef = useRef(false);
  const recordedActionsRef = useRef<LedAction[]>([]);
  const startTimeRef = useRef(0);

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
    if (bleCharacteristicRef.current) {
      try {
        const encoder = new TextEncoder();
        await bleCharacteristicRef.current.writeValue(encoder.encode(data));
      } catch (e) {
        //console.error("Bluetooth send error:", e);
      }
    }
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
      console.log("Show saved to cloud!");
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
    console.log("Playing show:", show);
    show.actions.forEach((action) => {
      setTimeout(() => {
        setColor(action.color);
        setBrightness(action.brightness);
        if (iroInstance.current)
          iroInstance.current.color.hexString = action.color;
        updateDevice(action.color, action.brightness);
      }, action.timestamp);
    });
  };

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
  }, [brightness]);

  async function handlePulse() {
    if (timerRef.current) clearTimeout(timerRef.current);

    setIsPulsing(true);
    await sendToEsp(applyBrightness(color, 100));

    addToRecording(color, 100);

    timerRef.current = setTimeout(async () => {
      setIsPulsing(false);
      await sendToEsp(applyBrightness(color, brightness));
      addToRecording(color, brightness);
    }, 1);
  }

  function updatePickerColor(newColor: string) {
    setColor(newColor);
    if (iroInstance.current) iroInstance.current.color.hexString = newColor;
    updateDevice(newColor, brightness);
  }

  const deleteShow = async (showId: string) => {
    try {
      await deleteDoc(doc(db, "shows", showId));

      setShows((prev) => prev.filter((s) => s.id !== showId));

      console.log("Show deleted from cloud");
    } catch (e) {
      console.error("Error deleting show: ", e);
    }
  };

  const renameShow = async (showId: string, newName: string) => {
    try {
      const showRef = doc(db, "shows", showId);
      await updateDoc(showRef, { name: newName });

      setShows((prev) =>
        prev.map((s) => (s.id === showId ? { ...s, name: newName } : s)),
      );

      console.log("Show renamed successfully");
    } catch (e) {
      console.error("Error renaming show: ", e);
    }
  };

  return (
    <Paper p="xl" className={styles.container}>
      <Stack gap="xl" align="center">
        <BleConnector
          onConnected={(char) => {
            bleCharacteristicRef.current = char;
            updateDevice(color, brightness);
          }}
        />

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
              <Plus size={16} />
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
                <button
                  className={styles.deleteBtnX}
                  onClick={() =>
                    setSavedColors(savedColors.filter((_, idx) => idx !== i))
                  }
                >
                  <X size={12} strokeWidth={3} />
                </button>
              </div>
            ))}
          </Group>
        </section>

        <Stack gap="md" w="100%">
          <Stack gap={4}>
            <Group gap="xs">
              <Sun size={14} />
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
            leftSection={<Circle size={20} />}
          >
            {isRecording ? "STOP RECORDING" : "START RECORDING"}
          </Button>
          <ShowsList
            shows={shows}
            onPlay={playShow}
            onDelete={deleteShow}
            onRename={renameShow}
          />
        </Stack>
      </Stack>
    </Paper>
  );
}
