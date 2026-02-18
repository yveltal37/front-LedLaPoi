import { useState } from "react";
import { Button, Text, Group } from "@mantine/core";

interface BleConnectorProps {
  onConnected: (characteristic: BluetoothRemoteGATTCharacteristic) => void;
}

export function BleConnector({ onConnected }: BleConnectorProps) {
  const [status, setStatus] = useState<
    "disconnected" | "connecting" | "connected"
  >("disconnected");

  const connect = async () => {
    setStatus("connecting");

    try {
      const device = await navigator.bluetooth.requestDevice({
        filters: [{ namePrefix: "ESP32" }], // יחפש מכשירים שמתחילים ב-ESP32

        optionalServices: ["4fafc201-1fb5-459e-8fcc-c5c9c331914b"], // ה-UUID של השירות ב-ESP
      });

      const server = await device.gatt?.connect();

      const service = await server?.getPrimaryService(
        "4fafc201-1fb5-459e-8fcc-c5c9c331914b",
      );

      const characteristic = await service?.getCharacteristic(
        "beb5483e-36e1-4688-b7f5-ea07361b26a8",
      );

      if (characteristic) {
        onConnected(characteristic);

        setStatus("connected");
      }
    } catch (error) {
      console.error("Bluetooth Error:", error);

      setStatus("disconnected");
    }
  };

  return (
    <Group mb="md">
      <Button
        onClick={connect}
        color={status === "connected" ? "green" : "blue"}
        loading={status === "connecting"}
      >
        {status === "connected" ? "Connected" : "Connect Bluetooth"}
      </Button>

      <Text size="sm" color="dimmed">
        Status: {status}
      </Text>
    </Group>
  );
}
