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

import { Plus, Sun, Zap, X } from "lucide-react"; 

import styles from "./LedControl.module.css"; 

import { BleConnector } from "../BleConnector/BleConnector"; 

 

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

  const timerRef = useRef<number | null>(null); 

  const bleCharacteristicRef = useRef<any>(null); 

 

  const sendToEsp = async (data: string) => { 

    if (bleCharacteristicRef.current) { 

      try { 

        const encoder = new TextEncoder(); 

        await bleCharacteristicRef.current.writeValue(encoder.encode(data)); 

      } catch (e) { 

        console.error("Bluetooth send error:", e); 

      } 

    } 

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

        setColor(newColor.hexString); 

        sendToEsp(newColor.hexString); 

      }); 

    } 

  }, []); 

 

  function handlePulse() { 

    if (timerRef.current) clearTimeout(timerRef.current); 

    setIsPulsing(true); 

    sendToEsp("#FFFFFF"); 

    timerRef.current = setTimeout(() =>{ 

      setIsPulsing(false); 

      sendToEsp(color); 

    } , 80); 

  } 

 

  function handleAddColor() { 

    const newColor = color.toUpperCase(); 

    if (!savedColors.includes(newColor)) { 

      setSavedColors([...savedColors, newColor]); 

    } 

  } 

 

  function updatePickerColor(newColor: string) { 

    setColor(newColor); 

    if (iroInstance.current) iroInstance.current.color.hexString = newColor; 

  } 

 

  return ( 

    <Paper p="xl" className={styles.container}> 

      <Stack gap="xl" align="center"> 

        <BleConnector onConnected={(char) => bleCharacteristicRef.current = char} /> 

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

              onClick={handleAddColor} 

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

              onChange={setBrightness} 

              min={10} 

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

        </Stack> 

      </Stack> 

    </Paper> 

  ); 

} 

 

 