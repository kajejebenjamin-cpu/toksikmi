// 105 curated Turkish cases across 7 categories with Women/Men splits & witty reactions
const CATEGORY_META = [
  { key: "ALL", label: "🎲 Karışık (Tümü)" },
  { key: "İLK BULUŞMA", label: "☕ İlk Buluşma" },
  { key: "ESKİ SEVGİLİ", label: "👻 Eski Sevgili" },
  { key: "HESAP & PARA", label: "💸 Hesap & Para" },
  { key: "SOSYAL MEDYA", label: "📱 Sosyal Medya" },
  { key: "MESAJLAŞMA", label: "💬 Mesajlaşma" },
  { key: "KISKANÇLIK", label: "🔒 Kıskançlık" },
  { key: "AİLE & ARKADAŞ", label: "🏠 Aile & Arkadaş" }
];

const RAW_CASES = [
  // ================= İLK BULUŞMA (15) =================
  ["ib-1", "İLK BULUŞMA", "Sana aşırı nazik davranıyor ama garsona siparişi verirken yüzüne bile bakmadan ters konuştu.", 91, 94, 87, "Garsona öyle davranan, 3 ay sonra sana neler yapar… Net toksik.", "Türkiye'nin %91'i masadan kalktı; o nezaket deneme sürümü olabilir!"],
  ["ib-2", "İLK BULUŞMA", "İlk buluşmaya 45 dakika geç kaldı, haber bile vermedi ve gelince 'İstanbul trafiği işte' deyip özür dilemedi.", 74, 79, 68, "Trafik olur ama haber vermemek ve özür dilememek net saygısızlık.", "İstanbul'da yaşayanların sabır eşiği gerçekten bambaşka seviyede!"],
  ["ib-3", "İLK BULUŞMA", "İlk buluşmanın 40 dakikası boyunca eski sevgilisinin ona ne kadar haksızlık yaptığını anlattı.", 92, 93, 90, "Buluşmaya değil ücretsiz terapi seansına çağrılmışsın!", "İyi bir dinleyicisin ama aşk hayatın danışmanlık ofisine dönmesin."],
  ["ib-4", "İLK BULUŞMA", "2 saatlik buluşmada sadece kendi işini, başarılarını ve arabasını anlattı; sana tek bir soru bile sormadı.", 85, 89, 79, "Sevgili değil, kendini alkışlayacak tek kişilik seyirci arıyor.", "'Heyecanından çok konuşmuştur' diyorsan büyük iyimserlik!"],
  ["ib-5", "İLK BULUŞMA", "İlk buluşmada annesini görüntülü arayıp telefonu sana çevirdi ve 'Anne bak, anlattığım kişi bu' dedi.", 78, 83, 72, "İkinci buluşmada nişan bohçası listesi gelirdi, erken fark ettin.", "Sıcakkanlı aile insanı mı yoksa anne onaylı ilişki mi? Cesur karar!"],
  ["ib-6", "İLK BULUŞMA", "Buluştuğunuz kafede 3 kez telefonuna bakıp 'Pardon işten yazıyorlar' dedi ama hızlıca cevap yazıp kapattı.", 34, 41, 26, "Çoğunluk bunu normal buldu ama sen ilk günden tam ilgi bekliyorsun!", "Türkiye'nin %66'sı seninle aynı fikirde: Gerçekten acil iş olabilir."],
  ["ib-7", "İLK BULUŞMA", "Buluşma sonunda seni eve bırakmak yerine 'Benim yolum ters, şuradan metroya binersin' dedi.", 49, 64, 32, "Türkiye tam ikiye bölündü! Kadınların %64'ü bunu toksik buldu.", "Erkeklerin %68'i bunu gayet normal buldu, tartışma büyük!"],
  ["ib-8", "İLK BULUŞMA", "İlk buluşmada 'Ben çok kıskanç biriyim, baştan söyleyeyim de sonra şaşırma' diye gülerek uyardı.", 76, 81, 70, "Baştan uyarıyorsa fragmanı izliyorsun demektir; film daha sert olur.", "Dürüstlüğüne puan verdin ama kırmızı bayrağı kendi eliyle teslim etmiş!"],
  ["ib-9", "İLK BULUŞMA", "Sipariş verirken senin fikrini sormadan 'İkimize de şundan alalım, ben ne yiyeceğini bilirim' dedi.", 71, 78, 62, "Menüye karışan yarın hayatına da menü yazar.", "'İnisiyatif alıyor, hoşuma gitti' diyen %29'luk taraftasın."],
  ["ib-10", "İLK BULUŞMA", "Buluşmada sadece çay içtiniz ve kalkarken 'Bu akşam çok eğlendim ama daha çok arkadaş enerjisi aldım' dedi.", 24, 21, 28, "Açık sözlü olmak toksiklik değilmiş gibi görünüyor ama can yakıcı tabii.", "Türkiye'nin %76'sı dürüstlüğünü normal ve sağlıklı buldu!"],
  ["ib-11", "İLK BULUŞMA", "Birlikte sinemaya gittiniz, film boyunca telefonun parlaklığı en sondayken mesajlaştı ve yanındakiler uyardı.", 73, 76, 69, "Hem sana hem salona saygısı yok. Net kırmızı bayrak.", "Film sıkıcıydı diye kurtarmaya çalıştın ama yine de dikkat et."],
  ["ib-12", "İLK BULUŞMA", "İlk buluşmada 'Senin doğum saatin kaç? Haritana bakmadan devam edemem' dedi.", 46, 36, 58, "Erkeklerin %58'i burç sorgusunu toksik buldu, kadınlarda bu oran %36!", "Türkiye ikiye bölündü; yıldız haritasına şans veren taraftasın."],
  ["ib-13", "İLK BULUŞMA", "Karşı masadan geçen birini süzüp sonra sana dönerek 'Yok ya sen daha iyisin' diye şaka yaptı.", 88, 92, 82, "Bunu şaka sanan insanla mizah anlayışınız hiç uyuşmaz.", "Özgüvenin tavan ama o 'şaka' biraz fazla cesur olmuş."],
  ["ib-14", "İLK BULUŞMA", "İlk buluşmaya eşofman ve spor ayakkabıyla geldi, 'Ben rahat insanım, kasılmayı sevmem' dedi.", 52, 65, 37, "Türkiye tam ortadan ikiye bölündü! İlk izlenim önemli diyenlerdensin.", "'Doğal olsun yeter' diyen %48'lik rahat taraftasın."],
  ["ib-15", "İLK BULUŞMA", "Buluşma biter bitmez eve varmadan 'Bu gece sende kalabilir miyim, evim çok uzak' diye sordu.", 75, 84, 63, "İlk günden sınırları bu kadar hızlı zorlamak çoğu kişi için kırmızı bayrak.", "Açık iletişim iyidir deyip normal karşıladın."],

  // ================= ESKİ SEVGİLİ (15) =================
  ["es-1", "ESKİ SEVGİLİ", "'Eski sevgilimle hâlâ çok iyi arkadaşız, haftada iki kez kahve içiyoruz ama aramızda sıfır his var' dedi.", 86, 89, 82, "O kahvelerin yanında mutlaka eski anılar da servis ediliyordur.", "O kadar medeniyete İskandinavya'da bile rastlanmadı, dikkat et!"],
  ["es-2", "ESKİ SEVGİLİ", "Bütün eski sevgililerinden 'Hepsi psikopattı, hepsi beni aldattı, ben hep mağdurum' diye bahsediyor.", 87, 90, 83, "Ortak payda hep kendisiyse sorun eski sevgililerde olmayabilir!", "Sıradaki 'psikopat eski sevgili' adayı olmamak için gözünü dört aç."],
  ["es-3", "ESKİ SEVGİLİ", "Sana sinirlendiği bir anda ağzından yanlışlıkla eski sevgilisinin ismi çıktı, sonra 'Dilim sürçtü' dedi.", 69, 75, 62, "Bilinçaltı bazen şifresiz konuşur. Kırmızı bayrak dalgalandı!", "İnsanlık hali, kafa dalgınlığı deyip geçtin. Kalbin genişmiş."],
  ["es-4", "ESKİ SEVGİLİ", "Yeni bir ilişkiye başlamanızın üzerinden 3 ay geçti ama Instagram'da eski sevgilisiyle 15 fotoğrafı hâlâ duruyor.", 70, 76, 63, "Anı arşivi değil, geçmişe açık kapı gibi duruyor.", "Geçmişi silmek zorunda değil diyen %30'luk cool taraftasın!"],
  ["es-5", "ESKİ SEVGİLİ", "Eski sevgilisinin aldığı pahalı saati/kolyeyi hâlâ her gün takıyor, 'Bunun parası çoktu, atacak değilim' diyor.", 48, 57, 38, "Türkiye tam ikiye bölündü! Kadınların %57'si toksik, erkeklerin %62'si normal dedi.", "Ekonomik gerçekçilik kazanmış gibi duruyor, %52 seninle aynı fikirde!"],
  ["es-6", "ESKİ SEVGİLİ", "Eski sevgilisinin doğum gününde 'Medeni insanlarız' diyerek kutlama mesajı attı.", 56, 63, 48, "Medeniyet güzel ama bazı kapılar kapalı kalmalı.", "Gerçekten olgunluk göstergesi diyen %44'lük taraftasın."],
  ["es-7", "ESKİ SEVGİLİ", "Seninle yeni tatile çıktınız ama 'Geçen yaz eski sevgilimle şuraya gitmiştik, orası daha güzeldi' dedi.", 89, 92, 85, "Tatili de ilişkiyi de tek cümlede sabote etmiş. Net toksik!", "Kıyaslamaya karşı sinirlerin çeliktenmiş, helal olsun."],
  ["es-8", "ESKİ SEVGİLİ", "Eski sevgilisinin annesiyle hâlâ bayramlarda mesajlaşıp hal hatır soruyor.", 51, 58, 43, "Türkiye ikiye bölündü! 'Aileye saygı' mı yoksa 'kopamamak' mı?", "Eski dostluklara vefa deyip normal buldun."],
  ["es-9", "ESKİ SEVGİLİ", "Eski sevgilisini engellememiş, 'Engelleyince çocukça oluyor, umurumda değil ki' diyor.", 31, 39, 22, "Çoğunluk engellememeyi normal buldu; sen kesin çizgi çekmeyi seviyorsun.", "Türkiye'nin %69'u senin gibi düşünüyor: Umursamamak en büyük engel."],
  ["es-10", "ESKİ SEVGİLİ", "Tartıştığınızda 'Eski sevgilim bile bana böyle davranmazdı' cümlesini kurdu.", 93, 95, 90, "Kırmızı kart ve direkt soyunma odası! Tartışmasız toksik.", "Türkiye'nin %93'ü buna dayanamadı, senin sabrın efsane."],
  ["es-11", "ESKİ SEVGİLİ", "Telefonunun galerisinde gizli klasörde eski sevgilisinin fotoğraflarını sakladığını fark ettin.", 91, 94, 87, "Gizli klasör = kapanmamış defter. Çok net kırmızı bayrak.", "Anılara saygı bu kadar da gizli olmamalı sanki…"],
  ["es-12", "ESKİ SEVGİLİ", "Eski sevgilisi gece 02:00'de arayınca 'Kötü durumda olabilir' diyerek açıp 20 dakika konuştu.", 79, 85, 72, "Gece 02:00 acil servisi değilsin; sınır çizilmemiş.", "İnsanlık görevi deyip olgunlukla karşıladın."],
  ["es-13", "ESKİ SEVGİLİ", "Seninle ilk kez gittiğiniz kafeyi seçerken meğer oranın eski sevgilisiyle favori mekanları olduğunu öğrendin.", 62, 68, 54, "Şehirde başka kafe mi kalmadı? Haklı bir rahatsızlık.", "Kahvesi güzelse mekanın suçu yok deyip geçtin."],
  ["es-14", "ESKİ SEVGİLİ", "Eski sevgilisinin yeni sevgilisini her hafta sahte hesaptan stalkladığını itiraf etti.", 88, 86, 90, "Hâlâ oradaysa seninle tam olarak burada değildir.", "'Meraktan bakıyordur' diye hafife alıyorsan dikkat!"],
  ["es-15", "ESKİ SEVGİLİ", "Eski sevgilisinden kalan ortak Spotify çalma listesini hâlâ dinliyor.", 38, 44, 31, "Şarkıların günahı yok diyen %62'ye karşı sen net tavır koydun.", "İyi müzikten vazgeçilmez diyen çoğunlukla aynı fikirdesin!"],

  // ================= HESAP & PARA (15) =================
  ["hp-1", "HESAP & PARA", "İlk buluşmada hesabı yarı yarıya ödediniz ama eve gidince 'tatlıdan iki kaşık aldın, 85 TL atar mısın' diye IBAN attı.", 95, 97, 92, "85 TL için IBAN atan yarın nefesinin vergisini keser. Net toksik!", "Türkiye'nin %95'i engeli bastı, sen hâlâ şans veriyorsun…"],
  ["hp-2", "HESAP & PARA", "Lüks bir mekanı o ısrarla seçti, en pahalı yemekleri söyledi ama hesap gelince 'Cüzdanımı evde unutmuşum' dedi.", 92, 94, 89, "Temassız ödeme çağında cüzdan bahanesi yenmez!", "Kalbin kadar cüzdanın da temizmiş ama aynı numara tekrarlanmasın."],
  ["hp-3", "HESAP & PARA", "Sana aldığı küçük bir hediyeyi uzatırken 'Bunun için tam 4.500 TL verdim, kıymetini bil' dedi.", 83, 86, 79, "Etiketi sökülmeyen hediye sevgi değil, borç senedidir.", "Patavatsız ama cömert diyerek kurtarmaya çalıştın."],
  ["hp-4", "HESAP & PARA", "Sürekli marka giyiniyor ama 3 ayrı bankadan icralık olduğunu ve arkadaşlarından borç istediğini öğrendin.", 88, 91, 84, "Gösteriş için batmış biriyle ortak gelecek hayali çok riskli.", "'Ben onu toparlarım' sendromu erken başlamış olabilir…"],
  ["hp-5", "HESAP & PARA", "İlk buluşmada hesap geldiğinde 'Alman usulü yapalım mı?' diye kibar bir şekilde sordu.", 28, 39, 16, "Kadınların %39'u, erkeklerin sadece %16'sı bunu toksik buldu!", "Türkiye'nin %72'si bunu gayet medeni ve normal buldu."],
  ["hp-6", "HESAP & PARA", "Sevgilinin maaşını ilk ay içinde kuruşuna kadar sordu ve 'Bu parayla nasıl geçiniyorsun?' dedi.", 86, 84, 89, "Hem sınır ihlali hem küçümseme. İki kırmızı bayrak birden!", "Açık sözlü finansal planlama deyip geçebildin, büyük sabır."],
  ["hp-7", "HESAP & PARA", "Her buluşmada hesabı sen ödüyorsun, bir kez bile 'Bu sefer benden olsun' ya da 'Yarısını atayım' demedi.", 84, 77, 91, "Erkeklerin %91'i, kadınların %77'si bunu net toksik buldu!", "Gönlümden kopuyor diyorsan sorun yok ama denge önemli."],
  ["hp-8", "HESAP & PARA", "Senden acil diyerek borç aldı, ödeme günü geçeli 2 ay oldu ama o sırada tatile gidip story attı.", 94, 95, 93, "Borcunu ödemeden tatil story'si atmak… Tartışmasız toksik!", "Bu kadar iyi niyetle finansal açıdan çok üzülebilirsin."],
  ["hp-9", "HESAP & PARA", "Restoranda adisyonu tek tek 5 dakika inceleyip 'Biz bu suyu istemedik' diye garsonla tartıştı.", 44, 52, 35, "Türkiye ikiye bölündü! Kadınların %52'si gerilirken erkeklerin %65'i 'haklı' dedi.", "Hakkını aramak toksiklik değil diyen %56'lık taraftasın."],
  ["hp-10", "HESAP & PARA", "Sevgililer Günü'nde hediye almadı ve 'Bunlar kapitalizmin oyunu, ben kutlamıyorum' dedi.", 53, 66, 39, "Büyük kadın-erkek ayrımı! Kadınların %66'sı toksik, erkeklerin %61'i normal dedi.", "Özel günlere takılmayan %47'lik rahat taraftasın."],
  ["hp-11", "HESAP & PARA", "Kendi harcamalarını kuruşu kuruşuna hesaplıyor ama senin kredi kartınla alışveriş yaparken hiç çekinmiyor.", 91, 90, 93, "Çifte standardın kitabını yazmış. Net toksik!", "Cömertliğin sınır tanımıyor ama adalet nerede?"],
  ["hp-12", "HESAP & PARA", "Tatile çıkmadan önce her kuruşu Excel tablosuna yazıp tatil sonunda 14 TL farkı bile istedi.", 78, 84, 71, "Tatilde Excel açan insanla hayat biraz fazla muhasebe olur.", "Hesaplı ve düzenli insan iyidir diyen %22'lik azınlıktasın."],
  ["hp-13", "HESAP & PARA", "Sana hediye alırken 'Beğenmezsen fişi burada, değiştirirsin' diye fişini poşete koydu.", 19, 16, 22, "Türkiye'nin %81'i bunu düşünceli ve normal buldu!", "Pratik ve düşünceli hareket; çoğu kişi seninle aynı fikirde."],
  ["hp-14", "HESAP & PARA", "Ailesinin zengin olduğunu her sohbete sıkıştırıyor ama kafede çay parasını bile ödemekten kaçıyor.", 89, 92, 85, "Hem hava atıp hem hesap kaçırmak en klasik kırmızı bayrak.", "Aile servetini koruma içgüdüsü diye yorumladın herhalde!"],
  ["hp-15", "HESAP & PARA", "Kendi doğum gününde senden özellikle 25.000 TL'lik bir çanta/telefon linki atıp 'Bunu bekliyorum' dedi.", 87, 81, 93, "Hediye sürprizdir, sipariş listesi değil! Net toksik.", "Ne istediğini bilen insan iyidir diyorsan bütçene kuvvet!"],

  // ================= SOSYAL MEDYA (15) =================
  ["sm-1", "SOSYAL MEDYA", "Instagram'da 400 kişiyi takip ediyor; 380'i tanımadığı modeller ve her fotoğrafı anında beğeniyor.", 84, 91, 75, "Algoritması değil niyeti bozuk. Erken tespit!", "Sanat ve estetik meraklısı olduğuna inanman büyük başarı."],
  ["sm-2", "SOSYAL MEDYA", "6 aydır sevgilisiniz ama seni tek bir hikayesinde bile paylaşmadı; 'Nazardan korkuyorum' dedi.", 76, 83, 68, "Nazar değil, yedek kulübesi dağılmasın korkusu olabilir…", "Gerçekten özel hayatını gizli tutmayı seven biri de olabilir!"],
  ["sm-3", "SOSYAL MEDYA", "Seni test etmek için sahte bir Instagram hesabı açıp sana yürüdüğünü itiraf etti.", 90, 88, 92, "Dedektiflik bürosu değil ilişki yaşıyorsunuz. Net toksik!", "'Ne kadar sevdiğinden yapmış' diyorsan bu film gerilimli biter."],
  ["sm-4", "SOSYAL MEDYA", "Seninle kavga ettiği akşam 'Yalnızlık güzeldir' yazılı imalı bir story paylaşıp sabah sildi.", 75, 72, 78, "Sorunu seninle değil takipçileriyle çözmeye çalışıyor.", "Anlık duygusal patlama deyip tolere ettin."],
  ["sm-5", "SOSYAL MEDYA", "Takipçi sayın ondan fazla diye 'Sen kesin DM'den yürüyenlerle konuşuyorsundur' diye triplendi.", 82, 85, 78, "Özgüvensizliğini sana suçlama olarak yansıtıyor.", "Kıskançlık sevgi göstergesidir ekolünden misin?"],
  ["sm-6", "SOSYAL MEDYA", "Senin attığın her fotoğrafı beğenmiyor, 'Instagram'a pek girmiyorum' diyor ama 2 dakika önce başkasını beğenmiş.", 79, 86, 70, "Girmemesi değil, sana denk gelmemesi düşündürücü.", "Algoritma gerçekten göstermemiş olabilir diyen iyimser taraftasın!"],
  ["sm-7", "SOSYAL MEDYA", "Sosyal medya hesapları tamamen kapalı, fotoğrafı yok ve 'Ben sosyal medya kullanmıyorum' diyor.", 26, 31, 20, "Türkiye'nin %74'ü sosyal medyasız insanı normal (hatta yeşil bayrak) buldu!", "Bazen en huzurlu insanlar hiç paylaşım yapmayanlardır."],
  ["sm-8", "SOSYAL MEDYA", "Senin yakın arkadaşlarınla paylaştığın story'ye 'Bunu herkesin görmesi şart mıydı?' diye çıkıştı.", 77, 84, 69, "Paylaşımlarını denetleyen bir editör değil sevgili arıyorsun.", "Koruyucu yaklaşım deyip normal karşıladın."],
  ["sm-9", "SOSYAL MEDYA", "Her yediğiniz yemeği 10 dakika soğutana kadar 20 açıdan fotoğrafını çekmeden yemene izin vermiyor.", 54, 43, 66, "Kadın-erkek ayrımı! Erkeklerin %66'sı toksik, kadınların %57'si normal dedi.", "Anı ölümsüzleştirmek güzeldir diyen taraftasın."],
  ["sm-10", "SOSYAL MEDYA", "Birlikte fotoğraf paylaştığında seni etiketlemedi ve yorumları kapattı.", 71, 78, 63, "Paylaşmış gibi yapıp gizlemek… Şüpheli hareket!", "Göz önünde olmayı sevmiyor olabilir deyip geçtin."],
  ["sm-11", "SOSYAL MEDYA", "Sana sormadan Instagram biyografisine ikinizin baş harflerini ve kilit emojisi 🔒 koydu.", 42, 37, 48, "Türkiye oldukça bölündü; sen bunu biraz fazla sahiplenici buldun.", "Romantik ve tatlı bir jest diyen %58'lik taraftasın!"],
  ["sm-12", "SOSYAL MEDYA", "Eski flörtlerinin hepsini 'Yakın Arkadaşlar' listesinde tutmaya devam ediyor.", 85, 90, 79, "Yakın Arkadaşlar değil, Yedek Kulübesi listesi o!", "Sosyal çevresi geniş deyip takılmadın, özgüvenin sağlam."],
  ["sm-13", "SOSYAL MEDYA", "Senin bir fotoğrafına kalp atan karşı cinsten iş arkadaşına gizlice 'Kimsin sen?' diye DM atmış.", 89, 91, 86, "İş hayatını bile riske atan kontrolcülük. Net toksik!", "Bu kadar sert sahiplenmeyi normal karşılamak büyük cesaret."],
  ["sm-14", "SOSYAL MEDYA", "Her sabah 'Günaydın' yazmadan önce mutlaka spor salonundan aynalı story atıyor.", 33, 38, 27, "Çoğunluk bunu sadece rutin/normal buldu ama senin sabrını zorlamış!", "Disiplinli insan, zararsız bir alışkanlık diyen %67'lik taraftasın."],
  ["sm-15", "SOSYAL MEDYA", "Beğenisi az gelince seninle olan fotoğrafı 1 saat sonra arşivledi.", 73, 77, 68, "İlişkiyi değil etkileşimi yaşıyor gibi duruyor.", "Estetik kaygıdır, takılmam diyen %27'lik taraftasın."],

  // ================= MESAJLAŞMA (15) =================
  ["ms-1", "MESAJLAŞMA", "Mesajlarına 6 saat sonra dönüyor ama o sırada 4 farklı Instagram hikayesi atmış.", 78, 84, 71, "Vakti yok değil, sana vakti yok. Bunu erken görmek erdem.", "'Taslakta bekliyordur' bahanesiyle kendi kendini ikna ediyorsun!"],
  ["ms-2", "MESAJLAŞMA", "Hiçbir şey demeden 3 hafta ortadan kayboldu, sonra hiçbir şey olmamış gibi 'Naber ya özledim' yazdı.", 93, 95, 90, "Diğer flörtü tutmayınca yedek listeye dönmüş. Net toksik!", "Türkiye'nin %93'ü görüldü bile atmadı, sen ikinci şansı verdin!"],
  ["ms-3", "MESAJLAŞMA", "Gündüzleri hiç yazmıyor ama ne zaman saat gece 01:30 olsa 'Uyudun mu?' diye mesaj atıyor.", 86, 91, 80, "Gündüz mesaisinde yok, gece vardiyasında aşk… Klasik kırmızı bayrak.", "Gece kuşu olduğuna inanmak istiyorsun ama 01:30 tesadüf değil!"],
  ["ms-4", "MESAJLAŞMA", "Özel konuşmalarınızın ekran görüntüsünü her akşam arkadaş grubuna atıp topluca yorumladıklarını öğrendin.", 81, 76, 87, "Tek kişiyle değil, 7 kişilik jüriyle flört ediyormuşsun!", "İlişkiyi halk oylamasına açmaya rahatsan sorun yok tabii."],
  ["ms-5", "MESAJLAŞMA", "Bariz şekilde haksız olduğu bir kavgada özür dilemek yerine 'Sen de çok alıngansın' diye konuyu sana çevirdi.", 91, 93, 88, "Klasik gaslighting! Hatalıyken seni suçlu hissettirenden uzaklaş.", "Barışmak için hep alttan alan taraf olursan çabuk yorulursun."],
  ["ms-6", "MESAJLAŞMA", "WhatsApp'ta 'Son görülme' ve 'Mavi tik' özelliği kapalı kullanıyor.", 22, 26, 18, "Türkiye'nin %78'i bunu kişisel gizlilik ve tamamen normal buldu!", "Huzurlu mesajlaşmanın sırrı mavi tiki kapatmak diyen çoğunluktasın."],
  ["ms-7", "MESAJLAŞMA", "Mesajına 10 dakika içinde dönmedin diye art arda 12 mesaj atıp 'Neredesin, kiminlesin?' diye aradı.", 88, 90, 85, "10 dakikada panik atak başlatan kontrolcülük. Net toksik!", "Çok özlediği için yapmıştır diyorsan biraz nefes alanı iste."],
  ["ms-8", "MESAJLAŞMA", "Uzun uzun derdini anlattığın 3 paragraflık mesaja sadece 'Hmm anladım 👍' yazıp kapattı.", 80, 86, 73, "O başparmak emojisi bazen ayrılık sebebidir!", "'Mesaj yazmayı sevmiyor, yüz yüze konuşuruz' diyen taraftasın."],
  ["ms-9", "MESAJLAŞMA", "Konuşurken sürekli 4 dakikalık sesli mesaj atıyor ve 'Yazmaya üşendim' diyor.", 37, 32, 43, "Podcast dinlemek istemeyen %37'lik taraftasın!", "Sesini duymak güzel, gayet normal diyen %63 ile aynı fikirdesin."],
  ["ms-10", "MESAJLAŞMA", "Sana kızdığında 3 gün boyunca tek kelime yazmadan sessizlik cezası (silent treatment) uyguluyor.", 89, 92, 85, "Konuşmak yerine sessizlikle cezalandırmak net duygusal manipülasyondur.", "Sakinleşmek için zamana ihtiyacı vardır deyip alttan aldın."],
  ["ms-11", "MESAJLAŞMA", "4 aydır her gün yazışıp görüşüyorsunuz ama 'Biz neyiz?' deyince 'Etiket koymayalım, akışına bırakalım' dedi.", 88, 93, 81, "'Akışına bırakalım' demek, 'daha iyisi çıkana kadar buradayım' demektir.", "Akış seni şelaleden sürüklemeden bir can yeleği bul!"],
  ["ms-12", "MESAJLAŞMA", "Her akşam yatmadan önce 'İyi geceler' yazmıyor, bazen konuşmanın ortasında uyuyakalıyor.", 27, 34, 19, "Türkiye'nin %73'ü uykunun kutsal ve normal olduğunu söyledi!", "Yorgunluk hali, büyütmeye gerek yok diyen çoğunluktasın."],
  ["ms-13", "MESAJLAŞMA", "Kavga ettiğinizde anında seni her yerden engelleyip 2 saat sonra engeli kaldırıp 'Özür dile' yazıyor.", 94, 95, 92, "Engel tuşunu duygusal şantaj aracı yapmak zirve toksiklik!", "Bu rollercoaster'a dayanmak gerçekten büyük kondisyon ister."],
  ["ms-14", "MESAJLAŞMA", "Sana 'Çok yoğunum' dedi ama WhatsApp'ta 1 saat boyunca sürekli 'Çevrimiçi' göründü.", 63, 71, 54, "İş için de çevrimiçi olabilir ama insanın içine kurt düşüyor!", "Belki iş grubuna yazıyordur deyip sakinliğini korudun."],
  ["ms-15", "MESAJLAŞMA", "Mesajlaşırken en ufak imla hatanda 'De ayrı yazılır' diye cümleni bölüp düzeltiyor.", 47, 44, 51, "Türkiye tam ikiye bölündü! TDK polisiyle flört zor diyenlerdensin.", "Doğru Türkçe sevdalısı, zararsız bir takıntı diyen %53'tesin."],

  // ================= KISKANÇLIK (15) =================
  ["ks-1", "KISKANÇLIK", "İlişkinin 2. haftasında 'Gizlimiz saklımız olmasın, Instagram şifreni ver' dedi.", 90, 92, 87, "2. haftada şifre isteyen, 2. ayda e-Devlet şifresi ister!", "Özel alan kavramına erken veda etmişsin."],
  ["ks-2", "KISKANÇLIK", "Sen duştayken telefonunun kilidini açıp 2 yıl önceki WhatsApp mesajlarına kadar okumuş.", 91, 93, 88, "2 yıl öncesine inen arkeologla gelecek kurulmaz. Net toksik!", "Güven problemi değil 'merak' diyorsan işin zor."],
  ["ks-3", "KISKANÇLIK", "Masaya oturur oturmaz telefonunu sessize alıp ekranı aşağı koyuyor ve tuvalete bile telefonla gidiyor.", 74, 80, 67, "Tuvalete telefonla gidenin sakladığı şey oyun skoru değildir.", "Belki sadece sosyal medyada geziniyordur, iyi niyetin güzel."],
  ["ks-4", "KISKANÇLIK", "Daha 1 aylık ilişkinizde dışarı çıkarken 'Bununla mı çıkacaksın, değiştir şunu' diye kıyafetine karıştı.", 83, 89, 75, "1. ayda kıyafete karışan, 6. ayda kiminle görüşeceğine de karar verir.", "Bunu sahiplenme diye yorumluyorsan sınırlarını gözden geçir."],
  ["ks-5", "KISKANÇLIK", "Dışarı arkadaşlarınla çıktığında senden anlık konum ve 'Kiminle oturduğunu göster' diye fotoğraf istedi.", 87, 90, 83, "İlişki değil adli kontrol şartı gibi. Net kırmızı bayrak!", "İçi rahat etsin diye atarım diyorsan çok sabırlısın."],
  ["ks-6", "KISKANÇLIK", "Karşı cinsten 10 yıllık çocukluk arkadaşınla tek başına kahve içmeni istemedi.", 55, 51, 59, "Türkiye tam ikiye bölündü! En çok tartışılan sınır konularından biri.", "Empati kurup bu hassasiyeti normal karşıladın."],
  ["ks-7", "KISKANÇLIK", "Telefonunun şifresini bilmek istemedi ama kendi şifresini de söylemedi, 'Özel alan önemli' dedi.", 18, 21, 15, "Türkiye'nin %82'si bunu en sağlıklı sınır olarak görüyor!", "Sağlıklı ilişkide mahremiyet şart; çoğunlukla aynı fikirdesin."],
  ["ks-8", "KISKANÇLIK", "Senin beğendiğin ünlü bir oyuncunun fotoğrafına 'Bunu niye beğeniyorsun, hayranın mı var?' diye bozuldu.", 76, 79, 72, "Hollywood yıldızını kıskanmak biraz fazla yorucu olur.", "Tatlı bir kıskançlık deyip gülüp geçtin."],
  ["ks-9", "KISKANÇLIK", "İkinizin telefonunda da 7/24 açık canlı konum uygulaması olmasını önerdi.", 66, 62, 71, "Güvenlik bahanesiyle 7/24 takip çoğu kişi için ağır kaçıyor.", "Güvenlik ve kolaylık açısından normal bulan %34'lük taraftasın."],
  ["ks-10", "KISKANÇLIK", "İş yerindeki ekip yemeğine gitmeni 'Orada karşı cinsten insanlar var, gidemezsin' diye yasakladı.", 92, 95, 88, "İş hayatına yasak koymak net kontrolcülük ve toksikliktir.", "Kariyerini bile kıskançlığa teslim ediyorsan bir durup düşün!"],
  ["ks-11", "KISKANÇLIK", "Sana 'Benden başka kimse seni bu kadar sevmez, kıymetimi bil' cümlesini sık sık kuruyor.", 85, 88, 81, "Özgüvenini kırıp kendine bağımlı hale getirme klasiği!", "Romantik bir söz gibi geliyor ama altında manipülasyon olabilir."],
  ["ks-12", "KISKANÇLIK", "Kendi arkadaşlarıyla sabaha kadar dışarı çıkıyor ama sen 23:00'te dışarıda olunca olay çıkarıyor.", 95, 97, 92, "Çifte standardın zirvesi! Türkiye'nin %95'i net toksik dedi.", "Buna normal diyorsan gerçekten çok geniş bir sabrın var."],
  ["ks-13", "KISKANÇLIK", "Senin telefonun çaldığında kimin aradığını görmek için her seferinde ekranına eğilip bakıyor.", 72, 75, 68, "Gizli bir şey olmasa bile sürekli gözetlenmek insanı boğar.", "Merak edip bakması normal diyen %28'lik taraftasın."],
  ["ks-14", "KISKANÇLIK", "Tatil fotoğrafında mayo/şort giydiğin kareyi paylaşmana 'Ben rahatsız oluyorum' diye izin vermedi.", 68, 78, 56, "Büyük kadın-erkek ayrımı! Kadınların %78'i toksik, erkeklerin %44'ü normal dedi.", "Partnerinin hassasiyetini gözetmeyi normal buldun."],
  ["ks-15", "KISKANÇLIK", "Sana hiç kıskançlık yapmıyor, 'Sana güveniyorum, istediğin gibi gez' diyor.", 14, 17, 11, "Türkiye'nin %86'sı bunu yeşil bayrak/normal buldu; biraz kıskanılmak istiyorsun galiba!", "Gerçek güven budur; çoğunlukla aynı fikirdesin!"],

  // ================= AİLE & ARKADAŞ (15) =================
  ["aa-1", "AİLE & ARKADAŞ", "En yakın arkadaşınla tanıştıktan hemen sonra 'O seni kıskanıyor, bence artık görüşme' dedi.", 87, 89, 84, "Seni çevrenden koparmaya çalışan insan en klasik manipülasyon işaretidir.", "Belki haklıdır diye düşündün ama yalnızlaştırılma tuzağına dikkat!"],
  ["aa-2", "AİLE & ARKADAŞ", "Tartıştığınız her konuyu annesine anlattığını ve annesinin ona 'Böyle yaz' diye mesaj dikte ettiğini öğrendin.", 93, 96, 89, "İki kişilik masada üçüncü koltuk hep dolu. Net toksik!", "Kayınvalide danışmanlığıyla yürüyen ilişki büyük cesaret ister!"],
  ["aa-3", "AİLE & ARKADAŞ", "Arkadaş ortamında seninle dalga geçip güldürdü, bozulduğunu görünce 'Şaka da mı yapmayalım, ne kasıntısın' dedi.", 88, 91, 84, "Kalabalıkta küçültüp sonra 'şaka yaptım' demek net saygısızlıktır.", "Mizah anlayışın geniş ama sınır çizmezsen dozu hep artar."],
  ["aa-4", "AİLE & ARKADAŞ", "Senin saatlerce uğraşıp yaptığın yemeği yerken 'Güzel olmuş ama annem buna biraz daha salça koyuyor' dedi.", 59, 69, 47, "Kadınların %69'u toksik dedi, erkeklerin %53'ü 'masum yorum' dedi!", "Patavatsızlık ama kötü niyet yok diyerek tolere ettin."],
  ["aa-5", "AİLE & ARKADAŞ", "1 haftadır planladığınız akşam yemeğini son 2 saat kala 'Çocuklar halı sahaya adam bulamadı' diye iptal etti.", 68, 79, 55, "Kadınların %79'u bunu toksik buldu! Kaleci eksiği senden önemli olmamalı.", "Halı saha kutsaldır deyip anlayış göstermen büyük olgunluk!"],
  ["aa-6", "AİLE & ARKADAŞ", "1 yıldır sevgilisiniz ama seni hâlâ hiçbir arkadaşıyla ve ailesiyle tanıştırmadı.", 82, 87, 76, "1 yılda hayatının hiçbir köşesine almıyorsa orada bir soru işareti var.", "Zamanı gelince tanıştırır deyip sabırla bekliyorsun."],
  ["aa-7", "AİLE & ARKADAŞ", "Haftada bir gün sadece kendi arkadaşlarıyla vakit geçirmek istediğini, senin gelmemeni söyledi.", 21, 25, 16, "Türkiye'nin %79'u bireysel alanı tamamen normal ve sağlıklı buldu!", "Her çiftin kendi arkadaş zamanı olmalı; sağlıklı bakış açısı."],
  ["aa-8", "AİLE & ARKADAŞ", "Ailesi senin hakkında kırıcı bir laf etti ama o hiç sesini çıkarmayıp 'Büyükler, idare et' dedi.", 89, 93, 84, "Partnerini ailesine karşı koruyamayan insanla evlilik çok zorlaşır.", "Aile içi huzuru bozmamak için alttan almayı normal buldun."],
  ["aa-9", "AİLE & ARKADAŞ", "En yakın arkadaşıyla her gün 2 saat konuşuyor ama sana gelince 'Konuşacak enerjim yok' diyor.", 77, 82, 71, "Enerjisi bitmemiş, sadece sana ayırmıyor.", "Arkadaş sohbeti kafa dağıtmak içindir deyip anlayış gösterdin."],
  ["aa-10", "AİLE & ARKADAŞ", "Doğum gününü tamamen unuttu, akşam sen hatırlatınca 'Ben tarihlerle aram iyi değil biliyorsun' dedi.", 66, 75, 55, "Takvime 10 saniyede alarm kurmak zor değil. Haklı bir kırmızı bayrak!", "Sayılarla arası kötüdür deyip affettin; umarım telafisi güzel olur."],
  ["aa-11", "AİLE & ARKADAŞ", "Senin başarın veya terfin olduğunda tebrik etmek yerine 'Şansın yaver gitmiş, bizim sektörde olsa yapamazdın' dedi.", 94, 95, 93, "Başarını kutlamayan değil, küçülten insan… Tartışmasız toksik!", "Türkiye'nin %94'ü buna anında kırmızı bayrak çekti."],
  ["aa-12", "AİLE & ARKADAŞ", "Evlenince mutlaka kendi annesinin yaşadığı apartmana taşınmak istediğini şimdiden şart koştu.", 74, 83, 63, "Kadınların %83'ü buna net kırmızı bayrak çekti!", "Aileye yakın olmak avantajdır diyen %26'lık taraftasın."],
  ["aa-13", "AİLE & ARKADAŞ", "Arkadaş grubunda senin hiç bilmediğin bir konuda seni övüp gurur duyduğunu söyledi.", 8, 6, 10, "Türkiye'nin %92'si bunu saf yeşil bayrak buldu!", "İşte aranan sağlıklı ilişki davranışı!"],
  ["aa-14", "AİLE & ARKADAŞ", "Ne zaman buluşacak olsanız 'Sen seç' diyor, hiç plan yapmıyor ama senin seçtiğin yerleri de beğenmiyor.", 75, 73, 77, "Sıfır emek, tam şikâyet… İnsanın enerjisini sömüren klasik tip.", "Kararsız insanları idare etmekte ustasın anlaşılan!"],
  ["aa-15", "AİLE & ARKADAŞ", "Kendi arkadaşlarının tüm kusurlarını savunuyor ama senin arkadaşlarının en ufak hatasında onları yerden yere vuruyor.", 84, 87, 80, "Adaletsiz ve taraflı bakış açısı uzun vadede çok yıpratır.", "Kendi çevresine alışık olduğu içindir deyip geçtin."]
];

// Deterministic realistic vote counts per case
const CASES_POOL = RAW_CASES.map((row, idx) => ({
  id: row[0],
  category: row[1],
  prompt: row[2],
  toxicPct: row[3],
  womenPct: row[4],
  menPct: row[5],
  roastToxic: row[6],
  roastNormal: row[7],
  votes: 640 + ((idx * 317 + 193) % 2850)
}));

function getDailyInfo() {
  const now = new Date();
  const epoch = new Date(2026, 0, 1);
  const localMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const dayIndex = Math.max(1, Math.floor((localMidnight - epoch) / 86400000) + 1);
  const dateKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  return { dayIndex, dateKey };
}

function seededShuffle(array, seed) {
  const arr = array.slice();
  let s = seed >>> 0;
  function nextRand() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  }
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(nextRand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function getDailyCases() {
  const { dayIndex } = getDailyInfo();
  // Ensure daily 5 cases have varied categories & balanced difficulty
  const shuffled = seededShuffle(CASES_POOL, dayIndex * 7919 + 101);
  const picked = [];
  const usedCats = new Set();
  for (const c of shuffled) {
    if (!usedCats.has(c.category)) {
      picked.push(c);
      usedCats.add(c.category);
    }
    if (picked.length === 5) break;
  }
  return picked;
}

function getSeenIds() {
  try {
    return JSON.parse(localStorage.getItem("tm_seen_ids") || "[]");
  } catch {
    return [];
  }
}

function markSeenIds(ids) {
  try {
    const existing = new Set(getSeenIds());
    ids.forEach((id) => existing.add(id));
    localStorage.setItem("tm_seen_ids", JSON.stringify([...existing]));
  } catch {}
}

function getCategoryCases(categoryKey) {
  const base = categoryKey === "ALL"
    ? CASES_POOL
    : CASES_POOL.filter((c) => c.category === categoryKey);

  const seen = new Set(getSeenIds());
  let unseen = base.filter((c) => !seen.has(c.id));

  // If fewer than 5 unseen remain in this category, reset seen for this category
  if (unseen.length < 5) {
    const baseIds = new Set(base.map((c) => c.id));
    const keptSeen = [...seen].filter((id) => !baseIds.has(id));
    try {
      localStorage.setItem("tm_seen_ids", JSON.stringify(keptSeen));
    } catch {}
    unseen = base.slice();
  }

  // Fisher-Yates shuffle
  const copy = unseen.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, 5);
}
