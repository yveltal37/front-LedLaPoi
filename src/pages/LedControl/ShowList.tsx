import { Stack, Group, Text, ActionIcon, Paper } from "@mantine/core";
import { Play, Trash2, Edit2 } from "lucide-react";
import type { LedShow } from "../../types/led";

interface ShowsListProps {
  shows: LedShow[];
  onPlay: (show: LedShow) => void;
  onDelete: (id: string) => void;
  onRename: (id: string, newName: string) => void;
  isPlaying: boolean;
}

export function ShowsList({ shows, onPlay, onDelete, onRename, isPlaying }: ShowsListProps) {
  return (
    <Stack gap="xs" w="100%" mt="xl">
      <Text fw={700} size="xs" c="dimmed">SAVED SHOWS</Text>
      {shows.length === 0 && <Text size="xs" c="dimmed" ta="center">No shows recorded yet</Text>}
      {shows.map((show) => (
        <Paper key={show.id} p="xs" withBorder style={{ backgroundColor: 'rgba(255,255,255,0.05)' }}>
          <Group justify="space-between">
            <Stack gap={0}>
              <Text size="sm" fw={500} c="white">{show.name}</Text>
              <Text size="xs" c="dimmed">{(show.duration / 1000).toFixed(1)}s | {show.actions.length} steps</Text>
            </Stack>
            <Group gap="xs">
              <ActionIcon 
                variant="light" 
                color="blue" 
                onClick={() => {
                  const newName = prompt("Enter new name for the show:", show.name);
                  if (newName && newName !== show.name) {
                    onRename(show.id, newName);
                  }
                }}
              >
                <Edit2 size={16} />
              </ActionIcon>

              <ActionIcon variant="light" color="green" onClick={() => onPlay(show)} disabled={isPlaying}>
                <Play size={16} />
              </ActionIcon>
              <ActionIcon variant="light" color="red" onClick={() => onDelete(show.id)}>
                <Trash2 size={16} />
              </ActionIcon>
            </Group>
          </Group>
        </Paper>
      ))}
    </Stack>
  );
}