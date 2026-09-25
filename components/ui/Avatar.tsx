import { Text, View } from "react-native";

interface AvatarProps {
  name: string;
  size?: number;
}

// Profil ekranında gerçek bir fotoğraf yoksa kullanıcı adının baş harfini gösteren basit avatar.
export function Avatar({ name, size = 64 }: AvatarProps) {
  const initial = name.trim().charAt(0).toUpperCase() || "?";
  return (
    <View
      style={{ width: size, height: size, borderRadius: size / 2 }}
      className="bg-primary items-center justify-center"
    >
      <Text style={{ fontSize: size / 2.2 }} className="text-white font-bold">
        {initial}
      </Text>
    </View>
  );
}
