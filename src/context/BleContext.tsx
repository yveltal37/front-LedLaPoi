import { createContext, useContext, useState, useRef, type ReactNode } from 'react';

interface BleContextType {
  isConnected: boolean;
  isConnecting: boolean;
  connect: () => Promise<void>;
  disconnect: () => void;
  sendData: (data: string) => Promise<void>;
  deviceName: string | null;
}

const BleContext = createContext<BleContextType | undefined>(undefined);

const SERVICE_UUID = "4fafc201-1fb5-459e-8fcc-c5c9c331914b"; 
const CHARACTERISTIC_UUID = "beb5483e-36e1-4688-b7f5-ea07361b26a8";

export const BleProvider = ({ children }: { children: ReactNode }) => {
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [deviceName, setDeviceName] = useState<string | null>(null);
  
  const deviceRef = useRef<BluetoothDevice | null>(null);
  const characteristicRef = useRef<BluetoothRemoteGATTCharacteristic | null>(null);

  const connect = async () => {
    setIsConnecting(true);
    try {
      const device = await navigator.bluetooth.requestDevice({
        filters: [{ namePrefix: 'ESP32' }, { namePrefix: 'LedLaPoi' }],
        optionalServices: [SERVICE_UUID]
      });
      const server = await device.gatt?.connect();
      const service = await server?.getPrimaryService(SERVICE_UUID);
      const characteristic = await service?.getCharacteristic(CHARACTERISTIC_UUID);

      deviceRef.current = device;
      characteristicRef.current = characteristic!;
      setDeviceName(device.name || "LedLaPoi Device");
      setIsConnected(true);

      device.addEventListener('gattserverdisconnected', () => {
        setIsConnected(false);
        setDeviceName(null);
      });
    } catch (error) {
      console.error("Connection failed", error);
    } finally {
      setIsConnecting(false);
    }
  };

  const disconnect = () => {
    deviceRef.current?.gatt?.disconnect();
    setIsConnected(false);
  };

  const sendData = async (data: string) => {
    if (!characteristicRef.current) return;
    try {
      const encoder = new TextEncoder();
      await characteristicRef.current.writeValue(encoder.encode(data));
    } catch (error) {
      //זה עשה הרבה שגיאות מתוך זה שאני מעביר לפעמין הרבה מידע בבת אחת, אז אני פשוט מדלג על השגיאות האלה
    }
  };

  return (
    <BleContext.Provider value={{ isConnected, isConnecting, connect, disconnect, sendData, deviceName }}>
      {children}
    </BleContext.Provider>
  );
};

export const useBle = () => {
  const context = useContext(BleContext);
  if (!context) throw new Error("useBle must be used within a BleProvider");
  return context;
};