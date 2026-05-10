import { Button, Text, Stack } from "@mantine/core";
import { useBle } from "../../context/BleContext";
import { Bluetooth } from "lucide-react";

export function BleConnector() {
  const { connect, isConnected, isConnecting, connectedPois ,disconnectAll} = useBle();

  return (
    <Stack align="center">
      <Button
        onClick={connect}
        color={isConnected ? "green" : "blue"}
        loading={isConnecting}
        leftSection={<Bluetooth size={20} />}
      >
        {connectedPois.length > 0 ? 
        connectedPois.length === 1 ?
        `Connected: ${connectedPois[0]?.name || "Unknown Device"}` : `Connected: ${connectedPois.length} devices` : "Connect Bluetooth"}
      </Button>
      <Button
        onClick={disconnectAll}
        color="red"
        disabled={!isConnected}
        leftSection={<Bluetooth size={20} />}
      >
        Disconnect All
      </Button>
      {isConnected && <Text size="xs" c="green">System is online</Text>}
    </Stack>
  );
}