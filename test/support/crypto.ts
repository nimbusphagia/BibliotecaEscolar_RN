// Reemplaza expo-crypto y react-native-quick-crypto con el crypto de Node.
import { pbkdf2, randomBytes } from "node:crypto";

export const getRandomBytes = (n: number) => new Uint8Array(randomBytes(n));

export { pbkdf2 };
