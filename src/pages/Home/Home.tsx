import { 
  Container, 
  Title, 
  Paper, 
  Text, 
  Avatar, 
  Stack, 
  Center, 
  Divider 
} from "@mantine/core";
import { useAuth } from "../../context/AuthContext";
import { BleConnector } from "../../components/BleConnector/BleConnector";

export function Home() {
  const { user } = useAuth();

  return (
        <Center
      style={{ width: "100vw", height: "100%", backgroundColor: "#101113" }}
    >
    <Container size="sm" py={50}>
      <Stack gap="xl">
        {/* User Profile Section */}
        <Center>
          <Stack align="center" gap="sm">
            <Avatar 
              src={user?.photoURL} 
              size={120} 
              radius={120} 
              style={{ border: '3px solid #228be6' }}
            />
            <Title order={2} c="white">
              Welcome, {user?.displayName || "Juggler"}
            </Title>
            <Text c="dimmed" size="sm">
              {user?.email}
            </Text>
          </Stack>
        </Center>

        <Divider label="System Connection" labelPosition="center" />

        {/* Bluetooth Connection Section */}
        <Paper 
          p="xl" 
          withBorder 
          radius="md" 
          style={{ 
            backgroundColor: 'rgba(255, 255, 255, 0.03)',
            backdropFilter: 'blur(10px)' 
          }}
        >
          <Stack align="center" gap="lg">
            <Stack align="center" gap={5}>
              <Title order={4} c="white">Connect Your Device</Title>
              <Text size="sm" ta="center" c="dimmed">
                Pair your LedLaPoi system via Bluetooth to start controlling colors, 
                recording shows, and managing your performances.
              </Text>
            </Stack>
            
            <BleConnector />
          </Stack>
        </Paper>
      </Stack>
    </Container>
    </Center>
  );
}