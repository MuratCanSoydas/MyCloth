import { Pressable, ScrollView, Text, View } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";

// Statik gizlilik politikası metni. Uygulama Supabase (bulut) altyapısını
// kullanır: hesap (e-posta/şifre) ve kıyafet/kombin verileri bulutta saklanır.
// Metin KVKK (Türkiye) ve GDPR (AB) ilkelerine uygun olarak hazırlanmıştır.
const SECTIONS: { title: string; body: string }[] = [
  {
    title: "1. Veri Sorumlusu",
    body:
      "MyCloth uygulamasının veri sorumlusu, uygulamayı geliştiren ve işleten MCS Studio'dur. Bu politika ile ilgili sorularınız için uygulama içindeki destek kanalları üzerinden bize ulaşabilirsiniz.",
  },
  {
    title: "2. Toplanan Veriler ve İşleme Amaçları",
    body:
      "Uygulamayı kullanırken şu veriler işlenir: (a) Hesap bilgileri: kayıt sırasında verdiğiniz ad ve e-posta adresi; (b) Kıyafet bilgileri: eklediğiniz kıyafetlerin fotoğrafları, kategorisi, kumaş türü ve yıkama koşulları; (c) Kombin ve kullanım geçmişi: oluşturduğunuz kombinler ve günlük giyim kayıtları. Bu veriler yalnızca uygulama içi özellikleri sunmak (dolap yönetimi, kombin önerileri, yıkama hatırlatıcıları, istatistikler) ve hesabınızı farklı cihazlarda senkronize tutmak amacıyla işlenir.",
  },
  {
    title: "3. Hukuki Dayanak",
    body:
      "Verileriniz, KVKK madde 5 ve GDPR madde 6 kapsamında, sizin açık rızanıza dayanarak işlenir. Kayıt olurken bu politikayı onaylamanız, rıza beyanınızı oluşturur. Rızanızı dilediğiniz zaman geri alabilirsiniz; bu durumda hesabınız ve verileriniz silinir.",
  },
  {
    title: "4. Verilerin Saklanması ve Güvenliği",
    body:
      "Verileriniz, güvenli bir bulut hizmeti olan Supabase'in sunucularında, şifreli bağlantılar üzerinden saklanır. Şifreniz düz metin olarak saklanmaz; güvenli şekilde işlenir. Her kullanıcı yalnızca kendi verilerine erişebilir (hesap tabanlı erişim kontrolü). Verileriniz, hesabınız aktif olduğu sürece saklanır; hesabınızı sildiğinizde kalıcı olarak kaldırılır.",
  },
  {
    title: "5. Verilerin Paylaşımı",
    body:
      "Verileriniz üçüncü taraflarla paylaşılmaz, satılmaz ve reklam amaçlı kullanılmaz. Yalnızca teknik altyapıyı sağlayan hizmet sağlayıcı (Supabase) verilerinize erişebilir; bu sağlayıcı da verileri yalnızca hizmetin işletilmesi için işler ve kendi gizlilik taahhütleriyle bağlıdır.",
  },
  {
    title: "6. Haklarınız",
    body:
      "KVKK madde 11 ve GDPR kapsamında şu haklara sahipsiniz: verilerinize erişme, hatalı verileri düzeltme, verilerinizi silme (hesap silme), işlemeye itiraz etme, verilerinizin taşınmasını talep etme ve rızanızı geri çekme. Bu talepler için uygulama içindeki destek kanalları üzerinden bize ulaşabilirsiniz; talepleriniz 30 gün içinde sonuçlandırılır. Ayrıca KVKK kapsamında Kişisel Verileri Koruma Kurumu'na şikayette bulunma hakkınız saklıdır.",
  },
  {
    title: "7. Çocukların Gizliliği",
    body:
      "Uygulama 13 yaşın altındaki çocuklara yönelik değildir ve bu yaş grubundan bilerek veri toplamaz. 13 yaş altı bir kullanıcının kayıt olduğunu fark edersek hesabı ve verileri derhal sileriz.",
  },
  {
    title: "8. Politika Değişiklikleri",
    body:
      "Bu politika zaman zaman güncellenebilir. Önemli değişiklikler uygulama içinde duyurulur ve güncel sürüm her zaman uygulama içindeki Gizlilik Politikası bölümünde yayınlanır. Değişikliklerin ardından uygulamayı kullanmaya devam etmeniz, güncellenmiş politikayı kabul ettiğiniz anlamına gelir.",
  },
  {
    title: "9. İletişim",
    body:
      "Bu politika ve verilerinizin işlenmesi hakkında sorularınız için uygulama içindeki destek kanallarını kullanabilirsiniz. Talepleriniz en geç 30 gün içinde yanıtlanır.",
  },
];

export default function GizlilikPolitikasiScreen() {
  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-row items-center justify-between px-5 py-3 border-b border-gray-100">
        <Pressable onPress={() => router.back()}>
          <Ionicons name="close" size={24} color="#111827" />
        </Pressable>
        <Text className="font-semibold text-gray-900">Gizlilik Politikası</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
        {SECTIONS.map((section) => (
          <View key={section.title} className="mb-5">
            <Text className="text-base font-semibold text-gray-900 mb-1.5">{section.title}</Text>
            <Text className="text-sm text-gray-600 leading-5">{section.body}</Text>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
