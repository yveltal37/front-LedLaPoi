import {
  Container,
  Title,
  Text,
  Paper,
  Stack,
  Group,
  Button,
  ThemeIcon,
  Center,
} from "@mantine/core";
import { Mail, MessageCircle, Info, Sparkles } from "lucide-react";

export function About() {
  return (
    <Center
      style={{ width: "100vw", height: "100%", backgroundColor: "#101113" }}
    >
      <Container size="sm" py={50}>
        <Stack gap="xl">
          <Title order={1} c="white">
            About LedLaPoi
          </Title>

          <Paper
            p="xl"
            withBorder
            radius="md"
            style={{ backgroundColor: "rgba(255,255,255,0.03)" }}
          >
            <Group mb="md">
              <ThemeIcon size="lg" radius="md" color="blue" variant="light">
                <Sparkles size={20} />
              </ThemeIcon>
              <Title order={3} c="white">
                The Innovation
              </Title>
            </Group>
            <Text size="lg" lh={1.6} c="dimmed">
              LedLaPoi is an advanced control system for LED Juggling Poi. Our
              platform allows you to design light shows in real-time, record
              motion sequences, and synchronize your lighting wirelessly with
              your performance using ESP32 technology.
            </Text>
          </Paper>

          <Paper
            p="xl"
            withBorder
            radius="md"
            style={{ backgroundColor: "rgba(255,255,255,0.03)" }}
          >
            <Title order={3} mb="lg" c="white">
              Contact Support
            </Title>
            <Stack gap="md">
              <Group>
                <ThemeIcon variant="none" c="blue">
                  <Mail size={20} />
                </ThemeIcon>
                <Text c="dimmed">supportLedLaPoi@gmail.com</Text>
              </Group>

              <Group mb="xs">
                <ThemeIcon variant="none" c="green">
                  <MessageCircle size={20} />
                </ThemeIcon>
                <Text c="dimmed">
                  Available for technical support via WhatsApp
                </Text>
              </Group>

              <Button
                component="a"
                href="https://wa.me/972526920496"
                target="_blank"
                color="green"
                size="md"
                fullWidth
                leftSection={<MessageCircle size={20} />}
              >
                Send WhatsApp Message
              </Button>
            </Stack>
          </Paper>
        </Stack>
      </Container>
    </Center>
  );
}
