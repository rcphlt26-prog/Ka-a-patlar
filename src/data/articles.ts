export type EditorialArticle = {
  slug: string;
  title: string;
  summary: string;
  seoTitle: string;
  seoDescription: string;
  category: string;
  publishedAt: string;
  calculatorHref: string;
  sections: { heading: string; paragraphs: string[] }[];
};

export const editorialArticles: EditorialArticle[] = [
  {
    slug: "araba-sahipligi-toplam-maliyeti",
    title: "Araba sahibi olmanın toplam maliyeti nasıl hesaplanır?",
    summary: "Araba bütçesini yalnızca satın alma fiyatıyla sınırlamadan; yakıt, bakım, vergi, sigorta ve değer kaybını birlikte değerlendirin.",
    seoTitle: "Araba Sahipliği Maliyeti Nasıl Hesaplanır? | Kaç Yazar",
    seoDescription: "Yakıt, bakım, sigorta, MTV, değer kaybı ve kullanım süresini hesaba katarak aracınızın aylık ve yıllık maliyetini planlayın.",
    category: "Araç ve Ulaşım",
    publishedAt: "2026-12-07T09:00:00+03:00",
    calculatorHref: "/hesapla/arac-sahipligi",
    sections: [
      {
        heading: "Satın alma fiyatı toplam maliyetin tamamı değildir",
        paragraphs: [
          "Bir otomobilin bütçeye etkisini anlamak için satın alma bedelinin yanında kullanım sırasında düzenli ödenen giderleri ve aracın zaman içindeki değer değişimini de düşünmek gerekir. Yakıt, sigorta ve kasko, motorlu taşıtlar vergisi, bakım, lastik, muayene, otopark ve geçiş ücretleri farklı aralıklarla ortaya çıkar. Bunları aynı döneme çevirip bir arada görmek, aylık bütçeyi daha gerçekçi planlamaya yardımcı olur.",
          "Araç kredisi kullanılıyorsa faiz ve kredi masrafları da ayrıca hesaba katılmalıdır. Bu kalemler kişiye ve sözleşmeye göre değiştiği için tahmini bir oran yerine elinizdeki gerçek ödeme planını kullanın.",
        ],
      },
      {
        heading: "Aylık ve yıllık giderleri aynı ölçüye getirin",
        paragraphs: [
          "Yıllık sigorta, vergi ve muayene tutarlarını yıllık gider olarak; otopark ve otoyol gibi giderleri ise aylık veya yıllık sıklığına göre kaydedin. Yakıt için yıllık kilometreyi, aracın 100 kilometrede tükettiği yakıtla ve kendi girdiğiniz litre fiyatıyla çarpın. Basit formül şöyledir: yıllık kilometre × tüketim ÷ 100 × litre fiyatı.",
          "Değer kaybı tahmini, alış fiyatı ile kullanım sonunda beklediğiniz satış değeri arasındaki farkın sahiplik süresine bölünmesiyle yıllıklaştırılabilir. İkinci el piyasa değeri kesin olmadığı için satış değerini senaryo olarak değerlendirin; aracı satarken oluşacak gerçek fiyat farklı olabilir.",
        ],
      },
      {
        heading: "Kişisel senaryonuzu nasıl kurarsınız?",
        paragraphs: [
          "Örneğin işe düzenli araçla giden biri, yıllık kilometre ve tüketim değerlerini kendi sürüşüne göre girip yakıt kaleminin toplam içindeki payını inceleyebilir. Aynı hesabı daha az kilometre veya farklı bir tahmini satış değeriyle tekrarlamak, kullanım yoğunluğunun ve sahiplik süresinin bütçeyi nasıl etkilediğini gösterir.",
          "Kaç Yazar'daki araba sahipliği hesaplayıcısı kullanıcı girdilerini toplar; varsayılan demo değerleri güncel piyasa fiyatı değildir. Sonuçlar tahmindir, resmi teklif veya finansal tavsiye yerine geçmez. Kaynağı doğrulanmış güncel fiyat bulunmadığından gerçek tutarlar için kendi poliçe, fatura ve tekliflerinizi kullanın.",
        ],
      },
    ],
  },
  {
    slug: "ev-kurma-butcesi-planlama",
    title: "Ev kurma bütçesi planlarken hangi kalemler unutulmamalı?",
    summary: "Beyaz eşya, mobilya, mutfak ve tekstil ihtiyaçlarını önceliklendirerek ev kurma bütçesini adım adım oluşturun.",
    seoTitle: "Ev Kurma Bütçesi: Gider Kalemleri ve Planlama | Kaç Yazar",
    seoDescription: "Ev kurarken ihtiyaç listesini oluşturun, eşya maliyetlerini kategorilere ayırın ve kendi fiyatlarınızla toplam bütçeyi hesaplayın.",
    category: "Ev ve Yaşam",
    publishedAt: "2026-12-07T09:00:00+03:00",
    calculatorHref: "/hesapla/ev-kurma",
    sections: [
      {
        heading: "İhtiyaç listesini odalara ve kullanım önceliğine göre hazırlayın",
        paragraphs: [
          "Yeni bir eve taşınırken bütün eşyaları aynı anda almak zorunda değilsiniz. Önce günlük yaşam için gerekli olanları belirleyin: yatak, buzdolabı, temel pişirme ekipmanı ve aydınlatma gibi. Sonra çamaşır makinesi, oturma grubu, masa, depolama, tekstil ve dekorasyon ihtiyaçlarını kullanım sırasına göre ekleyin.",
          "Listenizi beyaz eşya, mobilya, mutfak ve küçük ev aletleri, tekstil ve dekorasyon gibi gruplara ayırmak hem eksikleri görmeyi hem de bütçeyi aşamalara bölmeyi kolaylaştırır. Evde mevcut olan veya ikinci el alınabilecek parçaları listeden düşmek, hesabın size özel kalmasını sağlar.",
        ],
      },
      {
        heading: "Tek seferlik bedelleri ve ödeme takvimini ayırın",
        paragraphs: [
          "Ürün bedelini girerken teslimat, kurulum, montaj, garanti uzatma ve taksit maliyetini de teklifinizde varsa ayrıca değerlendirin. Bunlar standart ürün fiyatına dahil olmayabilir. Depozito, taşınma veya abonelik açılış giderleri ev kurma eşyasından farklı kalemlerdir; toplam ev başlangıç bütçenizde yer verecekseniz ayrı not edin.",
          "Toplam tutarı kaç ay içinde karşılayacağınızı belirleyip faizsiz aylık birikim hedefi çıkarabilirsiniz. Bu hedef bir kredi taksitini temsil etmez; yalnızca belirlediğiniz toplamı süreye böler. Taksit veya kredi kullanıyorsanız sözleşmedeki toplam geri ödemeyi ayrıca ekleyin.",
        ],
      },
      {
        heading: "Örnek plan ve veri notu",
        paragraphs: [
          "Örneğin tek başına eve çıkacak biri önce zorunlu eşyaların kendi mağaza tekliflerini girer, daha sonra ertelenebilir dekorasyon ve elektronik kalemlerini ekleyerek iki ayrı senaryoyu karşılaştırabilir. Böylece temel ihtiyaç bütçesiyle tüm alışveriş planı birbirine karışmaz.",
          "Kaç Yazar'ın ev kurma hesaplayıcısı kendi girdiğiniz kalemleri toplar ve seçtiğiniz süreye göre aylık ayırma tutarı gösterir. Formdaki demo değerler gerçek veya güncel fiyat iddiası taşımaz. Teslimat, montaj ve faiz hesaplamaya dahil değilse bunları kendi teklifinizden ekleyin.",
        ],
      },
    ],
  },
  {
    slug: "tek-basina-yasam-aylik-butcesi",
    title: "Tek başına yaşarken aylık bütçe nasıl çıkarılır?",
    summary: "Sabit ve değişken giderleri ayırın; konut, faturalar, market, ulaşım ve kişisel harcamalarla sürdürülebilir bir aylık plan hazırlayın.",
    seoTitle: "Tek Başına Yaşam Aylık Bütçesi Nasıl Yapılır? | Kaç Yazar",
    seoDescription: "Kira, aidat, faturalar, market ve ulaşımı ayrı izleyerek tek başına yaşamanın aylık ve yıllık bütçesini planlayın.",
    category: "Ev ve Yaşam",
    publishedAt: "2026-12-07T09:00:00+03:00",
    calculatorHref: "/hesapla/tek-basina-yasam",
    sections: [
      {
        heading: "Önce düzenli giderleri belirleyin",
        paragraphs: [
          "Aylık bütçe hazırlarken kira ve aidat gibi sabit ödemeleri; elektrik, su ve doğalgaz gibi dönemsel değişebilen faturaları ayrı yazın. İnternet ve telefon, market, ulaşım, sağlık, giyim, abonelikler ve dışarıda yemek gibi harcamaları da son birkaç ayın kendi kayıtlarına göre tahmin edin.",
          "Doğalgaz ve elektrik gibi giderler mevsime göre değişebilir. Tek bir düşük aylık fatura üzerinden yılın tamamını tahmin etmek yerine mümkünse farklı dönemlerin faturalarını inceleyip makul bir aylık ortalama belirleyin. Taşınma, tamir ve sağlık gibi seyrek giderler için ayrıca birikim payı tutmak, normal ayların bütçesini korur.",
        ],
      },
      {
        heading: "Aylık toplamı yıllık görünümle kontrol edin",
        paragraphs: [
          "Aylık harcamaların toplamı, bir yıl boyunca aynı gider düzeyi sürdüğü varsayımıyla on ikiyle çarpılarak yıllık tahmine çevrilebilir. Bu bir fiyat artışı tahmini değildir; yalnızca mevcut aylık girdilerin yıllıklaştırılmasıdır. Mevsimsel değişimleri veya beklenmedik masrafları ayrıca hesaba katmanız gerekir.",
          "Net gelir biliniyorsa gelirden aylık gider toplamını çıkarmak yaklaşık kalan tutarı verir. Sonucun pozitif olması tüm finansal hedeflerin karşılandığı anlamına gelmez; borç ödemesi, tasarruf, sağlık ve acil durum birikimleri ayrıca planlanmalıdır.",
        ],
      },
      {
        heading: "Örnek kullanım ve varsayımlar",
        paragraphs: [
          "Yeni bir şehre taşınmayı düşünen biri önce konut ve temel faturaları, sonra ulaşım ve günlük yaşam kalemlerini kendi gerçek teklif ve harcamalarına göre girebilir. Ulaşım biçimini veya dışarıda yemek sıklığını değiştirerek bütçenin hangi tercihlere duyarlı olduğunu görebilir.",
          "Kaç Yazar'ın tek başına yaşam hesaplayıcısı girdiğiniz aylık tutarları toplar; gelir girerseniz tahmini kalan miktarı da gösterir. Varsayılan demo rakamları güncel piyasa verisi değildir. Hesaplama, fiyat artışı, vergi değişikliği veya kişisel finansal tavsiye içermez.",
        ],
      },
    ],
  },
  {
    slug: "tatil-butcesi-hazirlama",
    title: "Tatil bütçesi hazırlarken ulaşım ve konaklama dışında neleri hesaba katmalı?",
    summary: "Seyahat süresi, kişi sayısı, yeme-içme, yerel ulaşım ve aktiviteleri aynı planda düşünerek tatil bütçesi oluşturun.",
    seoTitle: "Tatil Bütçesi Nasıl Hazırlanır? | Kaç Yazar",
    seoDescription: "Ulaşım, konaklama, günlük harcamalar, aktiviteler ve kişi sayısını hesaba katarak tatil toplam bütçenizi planlayın.",
    category: "Seyahat",
    publishedAt: "2026-12-07T09:00:00+03:00",
    calculatorHref: "/hesapla/tatil-maliyeti",
    sections: [
      {
        heading: "Seyahat günlerini ve gecelerini karıştırmayın",
        paragraphs: [
          "Konaklama bedeli genellikle gece üzerinden, yemek ve günlük harcamalar ise gün üzerinden planlanır. Gidiş ve dönüş günleri nedeniyle gün sayısı gece sayısından farklı olabilir. Seyahat tarihlerini netleştirip konaklama gecelerini, tam ve kısmi günlerde yapacağınız harcamaları ayrı düşünün.",
          "Ulaşımda uçak veya otobüs bileti kullanıyorsanız toplam bilet bedelini; araçla gidiyorsanız yakıt, geçiş ve otopark giderlerini ayrı hesaplayın. Şehir içi ulaşım, bagaj, transfer, vize ve seyahat sigortası gibi kalemleri yalnızca sizin planınıza uyuyorsa ekleyin.",
        ],
      },
      {
        heading: "Kişi başı harcamaları ve ortak giderleri ayırın",
        paragraphs: [
          "Konaklama ve araç gibi ortak giderler grupça paylaşılabilir; bilet ve bazı aktiviteler kişi başı hesaplanır. Her tutarın kişi başı mı yoksa tüm grup için mi olduğunu not edin. Aksi halde aynı gideri kişi sayısıyla yanlış çarpmak veya toplamdan çıkarmak bütçeyi hatalı gösterir.",
          "Toplam tatil maliyetini seyahat gününe veya kişi sayısına bölmek karşılaştırmayı kolaylaştırır. Daha önceden birikim yapacaksanız toplam bütçeyi kalan ay sayısına bölerek aylık hedef oluşturabilirsiniz. Bu hedef, faiz veya enflasyon etkisini içermez.",
        ],
      },
      {
        heading: "Örnek senaryo ve fiyat güvenilirliği",
        paragraphs: [
          "Örneğin iki kişilik bir gezi planında bilet ve günlük yeme-içme kişi başı, konaklama ise oda başı girilebilir. Farklı gece sayısı veya daha düşük günlük harcama senaryosu oluşturarak planın toplam bütçeye etkisini karşılaştırabilirsiniz.",
          "Kaç Yazar'ın tatil maliyeti hesaplayıcısı kullanıcı girdilerini kullanır. Bilet, otel veya döviz fiyatlarını otomatik olarak güncellediğini iddia etmez. Rezervasyon öncesi sağlayıcının son fiyatını ve iptal koşullarını kontrol edin.",
        ],
      },
    ],
  },
  {
    slug: "yolculuk-yakit-maliyeti",
    title: "Bir yolculuğun yakıt maliyeti nasıl hesaplanır?",
    summary: "Mesafe, aracın tüketimi ve kendi yakıt fiyatınızla yolculuk giderini; geçiş ücretleri ve yolcu paylaşımıyla birlikte hesaplayın.",
    seoTitle: "Yolculuk Yakıt Maliyeti Hesaplama Rehberi | Kaç Yazar",
    seoDescription: "Mesafe × tüketim ÷ 100 × litre fiyatı formülüyle yakıt giderini hesaplayın; geçiş ücretleri ve kişi başı maliyeti ekleyin.",
    category: "Araç ve Ulaşım",
    publishedAt: "2026-12-07T09:00:00+03:00",
    calculatorHref: "/hesapla/yakit-maliyeti",
    sections: [
      {
        heading: "Temel formül",
        paragraphs: [
          "Yaklaşık yakıt miktarını bulmak için yol mesafesini aracın 100 kilometrede tükettiği litreyle çarpıp 100'e bölün. Ardından çıkan litre miktarını kendi kullandığınız birim yakıt fiyatıyla çarpın. Formül: mesafe × tüketim ÷ 100 × litre fiyatı.",
          "Örneğin hesaplayıcıya güzergâh uzunluğunu, araç bilgisayarınızda veya üretici verisinde gördüğünüz tüketimi ve satın almayı planladığınız gün geçerli fiyatı girin. Bu bilgiler değiştikçe hesaplanan yakıt gideri de değişir. Trafik, hız, yük, hava ve yol koşulları gerçek tüketimi etkileyebileceğinden sonuç yaklaşık plandır.",
        ],
      },
      {
        heading: "Geçiş ücretleri ve kişi başı paylaşım",
        paragraphs: [
          "Köprü, otoyol ve feribot gibi ücretleri yakıt toplamına ayrıca ekleyin. Gidiş-dönüş yapacaksanız mesafeyi ve ilgili ücretleri iki yönü kapsayacak şekilde girin; tek yön verisini yanlışlıkla iki katına çıkarmadığınızdan emin olun.",
          "Yolculuk giderini paylaşacaksanız toplam tutarı araçtaki yolcu sayısına bölmek kişi başı tahmin verir. Bu basit paylaşım hesabı sürücü-yolcu arasında farklı ödeme anlaşmalarını veya araç aşınma maliyetini içermez. Düzenli aylık yolculuklarda sefer sayısı üzerinden aylık ve yıllık görünüm de alınabilir.",
        ],
      },
      {
        heading: "Fiyat kaynağı ve hesaplama sınırı",
        paragraphs: [
          "Kaç Yazar yakıt fiyatını otomatik olarak bir akaryakıt istasyonundan çekmez. Bu nedenle formdaki demo etiketli örnek fiyatları güncel fiyat olarak değerlendirmeyin; bölgenizdeki ve yakıt türünüzdeki gerçek fiyatı kendiniz girin. Tüketim değeri de aracınıza ve sürüş koşullarınıza göre değişir.",
          "Kısa veya uzun rota bütçesi için yakıt maliyeti hesaplayıcısını kullanın. Sonucu kesin yakıt tüketimi veya yol ücreti garantisi olarak değil, verdiğiniz varsayımlara dayalı planlama tahmini olarak değerlendirin.",
        ],
      },
    ],
  },
];

export function getEditorialArticle(slug: string): EditorialArticle | undefined {
  return editorialArticles.find((article) => article.slug === slug);
}
