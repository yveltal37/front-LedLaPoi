import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";

interface ConnectedPoi {
  id: string;
  name: string;
  characteristic: BluetoothRemoteGATTCharacteristic;
  device: BluetoothDevice;
}

interface BleContextType {
  isConnected: boolean;
  isConnecting: boolean;
  connect: () => Promise<void>;
  disconnectAll: () => void;
  sendData: (data: string) => Promise<void>;
  connectedPois: ConnectedPoi[];
}

const BleContext = createContext<BleContextType | undefined>(undefined);

const SERVICE_UUID = "4fafc201-1fb5-459e-8fcc-c5c9c331914b";
const CHARACTERISTIC_UUID = "beb5483e-36e1-4688-b7f5-ea07361b26a8";

export const BleProvider = ({ children }: { children: ReactNode }) => {
  const [connectedPois, setConnectedPois] = useState<ConnectedPoi[]>([]);
  const isConnected = connectedPois.length > 0;
  const [isConnecting, setIsConnecting] = useState(false);

  const connect = async () => {
    setIsConnecting(true);
    try {
      const device = await navigator.bluetooth.requestDevice({
        filters: [{ namePrefix: "ESP32" }, { namePrefix: "LedLaPoi" }],
        optionalServices: [SERVICE_UUID],
      });
      const server = await device.gatt?.connect();
      const service = await server?.getPrimaryService(SERVICE_UUID);
      const characteristic =
        await service?.getCharacteristic(CHARACTERISTIC_UUID);

      if (characteristic && device) {
        const newPoi: ConnectedPoi = {
          id: device.id,
          name: device.name || "LedLaPoi Device",
          characteristic: characteristic,
          device: device,
        };
        setConnectedPois((prev) => [...prev, newPoi]);
        device.addEventListener("gattserverdisconnected", () => {
          setConnectedPois((prev) => prev.filter((p) => p.id !== device.id));
        });
      }
    } catch (error) {
      console.error("Connection failed", error);
    } finally {
      setIsConnecting(false);
    }
  };

  const disconnectAll = () => {
    connectedPois.forEach((poi) => poi.device.gatt?.disconnect());
    setConnectedPois([]);
  };

  const sendData = async (data: string) => {
    if (connectedPois.length === 0) return;

    const encoder = new TextEncoder();
    const encodedData = encoder.encode(data);

    const sendPromises = connectedPois.map((poi) =>
      poi.characteristic.writeValue(encodedData).catch(() => {
        // מדלג על שגיאות עומס
      }),
    );

    await Promise.all(sendPromises);
  };

  return (
    <BleContext.Provider
      value={{
        isConnected,
        isConnecting,
        connect,
        disconnectAll,
        sendData,
        connectedPois,
      }}
    >
      {children}
    </BleContext.Provider>
  );
};

export const useBle = () => {
  const context = useContext(BleContext);
  if (!context) throw new Error("useBle must be used within a BleProvider");
  return context;
};
