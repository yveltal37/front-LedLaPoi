import { Button, Text, Stack } from "@mantine/core";
import { useBle } from "../../context/BleContext";
import { Bluetooth } from "lucide-react";

export function BleConnector() {
  const { connect, isConnected, isConnecting, deviceName } = useBle();

  return (
    <Stack align="center">
      <Button
        onClick={connect}
        color={isConnected ? "green" : "blue"}
        loading={isConnecting}
        leftSection={<Bluetooth size={20} />}
      >
        {isConnected ? `Connected: ${deviceName}` : "Connect Bluetooth"}
      </Button>
      {isConnected && <Text size="xs" c="green">System is online</Text>}
    </Stack>
  );
}