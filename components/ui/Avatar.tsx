import { Image, Text, View } from "react-native";

interface AvatarProps {
  name: string;
  size?: number;
  imageUri?: string | null;
}

// Profil ekranında kullanıcı fotoğrafı varsa onu, yoksa adının baş harfini
// gösteren "squircle" (yuvarlatılmış kare) avatar — Figma tasarımındaki gibi.
export function Avatar({ name, size = 64, imageUri }: AvatarProps) {
  const initial = name.trim().charAt(0).toUpperCase() || "?";
  return (
    <View
      style={{ width: size, height: size, borderRadius: size * 0.28 }}
      className="bg-primary items-center justify-center overflow-hidden"
    >
      {imageUri ? (
        <Image source={{ uri: imageUri }} style={{ width: size, height: size }} resizeMode="cover" />
      ) : (
        <Text style={{ fontSize: size / 2.4 }} className="text-white font-bold">
          {initial}
        </Text>
      )}
    </View>
  );
}
