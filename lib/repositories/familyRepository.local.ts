import { IFamilyRepository } from "./types";

// Yerel (AsyncStorage) modda aile özelliği yoktur: herkes kendi başına çalışır.
export const localFamilyRepository: IFamilyRepository = {
  async getMyFamily() {
    return null;
  },

  async createFamily() {
    throw new Error("Aile özelliği yalnızca çevrimiçi modda kullanılabilir");
  },

  async joinFamily() {
    throw new Error("Aile özelliği yalnızca çevrimiçi modda kullanılabilir");
  },

  async leaveFamily() {
    // Yerel modda aile yok, yapılacak bir şey yok.
  },
};
