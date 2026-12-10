/* Shared detective evidence catalogue — visual data only.
 * Approved rows have an exact file hash; pending rows never request image files.
 * New artwork is reviewed outside runtime, then explicitly promoted by ID.
 */
(function(root,factory){
 if(typeof module==="object"&&module.exports)module.exports=factory();
 else root.BirminghamDetectiveEvidence=factory();
})(typeof globalThis!=="undefined"?globalThis:this,function(){
 "use strict";
 const records={
  "001:envelope": {
    "title": "Конверт D-17",
    "status": "approved",
    "path": "assets/evidence-cinematic/envelope.webp",
    "sha256": "e79ae5600bfa2e337828cff029e9105608428013fa80d43ddf28a3fc6763be02",
    "width": 660,
    "height": 450
  },
  "001:key": {
    "title": "Ключ №17",
    "status": "approved",
    "path": "assets/evidence-cinematic/key.webp",
    "sha256": "6f9a0596588cce0c155775702816621e17435f69b4682efb15880d68263b9a3d",
    "width": 660,
    "height": 450
  },
  "001:invoice": {
    "title": "Копия накладной",
    "status": "approved",
    "path": "assets/evidence-cinematic/invoice.webp",
    "sha256": "1c16e36cd0a28b817574d8e70b58af0d0c3bbf6a8200bd108c2a428b1b2605b7",
    "width": 660,
    "height": 450
  },
  "001:receipt": {
    "title": "Квитанция",
    "status": "approved",
    "path": "assets/evidence-cinematic/receipt.webp",
    "sha256": "5aeb736ccef7dc308e467b38f91e98de11eac73d0d0e9b380bb5bef64d5ffe3d",
    "width": 660,
    "height": 450
  },
  "001:route": {
    "title": "Маршрут станции",
    "status": "approved",
    "path": "assets/evidence-cinematic/route.webp",
    "sha256": "b9c1494d95392759fdb26c0f3b230743b009f20f69c6d2f63de9ac9642af2003",
    "width": 660,
    "height": 450
  },
  "001:ledger": {
    "title": "Двойная ведомость",
    "status": "approved",
    "path": "assets/evidence-cinematic/ledger.webp",
    "sha256": "2002f49a5fe50f4e0909ac7eeae4d6ff1510d8d9c4e5a0954562a8b26c4993cb",
    "width": 660,
    "height": 450
  },
  "001:testimony": {
    "title": "Слова Рида",
    "status": "approved",
    "path": "assets/evidence-cinematic/testimony.webp",
    "sha256": "04b8dc98dc295eb9b016db80f082ec71ef5f30def8c74ab813341592cb937516",
    "width": 660,
    "height": 450
  },
  "001:note": {
    "title": "Записка Артура",
    "status": "approved",
    "path": "assets/evidence-cinematic/note.webp",
    "sha256": "4f23040eadcc35207299028c17d0011580264bdbc2a8b8aeb22592fbd0c1e9ab",
    "width": 660,
    "height": 450
  },
  "001:witness": {
    "title": "Показания Эвелин",
    "status": "approved",
    "path": "assets/evidence-cinematic/witness.webp",
    "sha256": "198741bb253f90160b7205af99ef0e8a3413b43f3c1e59c191d0930ffeea93f0",
    "width": 660,
    "height": 450
  },
  "001:ash": {
    "title": "Обгоревший лист",
    "status": "approved",
    "path": "assets/evidence-cinematic/ash.webp",
    "sha256": "05c3d2b739579c3fa843dc10f2fdd9c8270f6f8947a59276fc8805e6b8273c5f",
    "width": 660,
    "height": 450
  },
  "001:overheard": {
    "title": "Подслушанный разговор",
    "status": "approved",
    "path": "assets/evidence-cinematic/overheard.webp",
    "sha256": "1d4f418fea298b62d97bf515fa34e519310ea2e7f13247dbc0ea13bd6a6c0bfb",
    "width": 660,
    "height": 450
  },
  "002:dispatch_manifest": {
    "title": "Грузовая ведомость отправления",
    "status": "approved",
    "kind": "manifest",
    "brief": "Заверенная копия грузовой ведомости отправления, табличные строки, рукописная подпись; не добавлять пассажиров или фамилии, которых игрок ещё не узнал.",
    "path": "assets/detective-evidence/002/dispatch_manifest.webp",
    "sha256": "8eba55b67d2d71125a52b7662528059bad79d522f810033d07b87cf589723b52",
    "width": 660,
    "height": 450,
    "origin": "reviewed-scene-detail",
    "source": "assets/case002/scenes/case002-b03-scene--mobile.webp",
    "sourceSha256": "505e41792bc77ce761ea184efac9847adf89e9bdf6dc096c40624727d2d12074",
    "crop": [
      38,
      225,
      720,
      716
    ]
  },
  "002:arrival_manifest": {
    "title": "Подложная ведомость прибытия",
    "status": "approved",
    "kind": "manifest",
    "brief": "Копия ведомости прибытия: лист с колонками движения вагонов, без визуального доказательства подлога вне известного текста.",
    "path": "assets/detective-evidence/002/arrival_manifest.webp",
    "sha256": "98aa1146b1e2f622d847874a6eeb58a58be9f595237a8d661c57e5a95c67c5b8",
    "width": 660,
    "height": 450,
    "origin": "reviewed-scene-detail",
    "source": "assets/case002/scenes/case002-c05-scene--mobile.webp",
    "sourceSha256": "fe05ef08354ae2133b550972d05b6c4dbdac702b4e5cd77ecf7e6f6e2394d7fb",
    "crop": [
      0,
      230,
      720,
      750
    ]
  },
  "002:points_log": {
    "title": "Журнал стрелочного поста",
    "status": "pending",
    "kind": "manifest",
    "brief": "Копия журнала стрелочного поста, рукописные строки времени и движения; не циферблат."
  },
  "002:seal_scrap": {
    "title": "Обрывок пломбы вагона",
    "status": "pending",
    "kind": "photograph",
    "brief": "Небольшой чёрно-белый снимок фрагмента вагонной пломбы на нейтральной поверхности, не целая пломба."
  },
  "002:guard_payment": {
    "title": "Расходный ордер охраны",
    "status": "approved",
    "kind": "document",
    "brief": "Копия расходного ордера охраны, денежный документ с графами и подписью, не монеты.",
    "path": "assets/detective-evidence/002/guard_payment.webp",
    "sha256": "051a0adb0f60cfae20f452fe59cf83afded7a7953f8047fe38244c9e5ab12c3e",
    "width": 660,
    "height": 450,
    "origin": "reviewed-scene-detail",
    "source": "assets/case002/scenes/case002-b13-scene--mobile.webp",
    "sourceSha256": "fb12931ae8a0d0389ff3a6204da1d1704aa51a8cc4e6c64bb808ba3ab816819d",
    "crop": [
      10,
      230,
      720,
      765
    ]
  },
  "002:freight_chalk": {
    "title": "Меловая пометка груза",
    "status": "pending",
    "kind": "photograph",
    "brief": "Бумажная фиксация меловой пометки на грузе, фактура мела; не сам кусок мела."
  },
  "002:pressure_log": {
    "title": "Журнал давления на заводе",
    "status": "pending",
    "kind": "manifest",
    "brief": "Копия технического журнала давления, линованные таблицы показаний; не манометр."
  },
  "002:valve_photo": {
    "title": "Фотография защитного клапана",
    "status": "pending",
    "kind": "photograph",
    "brief": "Отпечаток фотографии промышленного защитного клапана; не современное оборудование."
  },
  "002:inspection_copy": {
    "title": "Копия акта Мерсера",
    "status": "approved",
    "kind": "document",
    "brief": "Копия акта проверки Мерсера, формуляр с полями и рукописными пометами.",
    "path": "assets/detective-evidence/002/inspection_copy.webp",
    "sha256": "977db127e09733a0073fd1c601829c06f452394c0e9cfc8d041597ca5fc918d0",
    "width": 660,
    "height": 450,
    "origin": "reviewed-scene-detail",
    "source": "assets/case002/scenes/case002-b10-scene--mobile.webp",
    "sourceSha256": "47d40555017a053f0e227cc47d329cbc26b1da5987f31bc32c9f795fb104a798",
    "crop": [
      0,
      170,
      720,
      805
    ]
  },
  "002:victim_register": {
    "title": "Реестр погибших работников",
    "status": "pending",
    "kind": "document",
    "brief": "Копия реестра работников, страницы с колонками, без вымышленных имён или чисел погибших."
  },
  "002:ada_statement": {
    "title": "Показания Ады Уэбб",
    "status": "pending",
    "kind": "statement",
    "brief": "Записанные показания Ады Уэбб, бумажная карточка свидетельства, без портрета или дополнительной подписи."
  },
  "002:mercer_signed_statement": {
    "title": "Подписанные показания Мерсера",
    "status": "pending",
    "kind": "statement",
    "brief": "Подписанные показания Мерсера, лист с рукописной подписью, без добавления новых сведений."
  },
  "002:old_excursion_ticket": {
    "title": "Старинный билет Курзон-стрит",
    "status": "approved",
    "kind": "ticket",
    "brief": "Копия реквизитов старого бледного железнодорожного билета Curzon Street, 1890-е; не билет 1920 года, не оригинал в руках героя, без современного кода.",
    "path": "assets/detective-evidence/002/old_excursion_ticket.webp",
    "sha256": "2d1088565417ced1820308867e24e891fc55e5e037e44dd5f4018c4af8134514",
    "width": 660,
    "height": 450,
    "origin": "reviewed-scene-detail",
    "source": "assets/case002/scenes/case002-a05-scene--mobile.webp",
    "sourceSha256": "6c27d14f0764caec4c48f3113d60e8ad602b75861c11a22ecde5cbf3ac711e80",
    "crop": [
      0,
      250,
      720,
      740
    ]
  },
  "002:hale_coat": {
    "title": "Описание шинели Эдварда Хейла",
    "status": "approved",
    "kind": "document",
    "brief": "Записанное описание шинели Хейла, нейтральный карандашный эскиз ткани и шинели; оригинал у полиции.",
    "path": "assets/detective-evidence/002/hale_coat.webp",
    "sha256": "e283278e4ba7fc7f065c4f64d379609c65e482dc7de48953e4f0cabe181e3e99",
    "width": 660,
    "height": 450,
    "origin": "reviewed-scene-detail",
    "source": "assets/case002/scenes/case002-a06-scene--mobile.webp",
    "sourceSha256": "39ccfd3ef6652bb3c101033ba9d599f82fb681dd3a744c6e71954bad6ecbd686",
    "crop": [
      0,
      130,
      720,
      900
    ]
  },
  "002:brackett_wire": {
    "title": "Заверенная телеграмма Брэкетта",
    "status": "pending",
    "kind": "telegraph",
    "brief": "Заверенная копия зарегистрированной телеграммы, исторический формуляр; не анонимная записка."
  },
  "002:bridge_witness": {
    "title": "Показания сторожа у моста",
    "status": "pending",
    "kind": "statement",
    "brief": "Запись показаний сторожа у моста, лист свидетельства; не портрет и не реконструкция убийства."
  },
  "002:guard_bootmark": {
    "title": "След каблука у моста",
    "status": "approved",
    "kind": "footprint",
    "brief": "Зафиксированный след каблука у моста, отпечаток/зарисовка следа без придуманного рисунка совпадения.",
    "path": "assets/detective-evidence/002/guard_bootmark.webp",
    "sha256": "c1dcab05709d5f3f90befbee7d239af59502f734319d00b24e21f6a155aec83c",
    "width": 660,
    "height": 450,
    "origin": "reviewed-scene-detail",
    "source": "assets/case002/scenes/case002-a08-scene--mobile.webp",
    "sourceSha256": "aaea067fd038a26ee5d1f26171d2847a27fc1f15e04221305b9d0b9a9e37fa08",
    "crop": [
      150,
      175,
      590,
      765
    ]
  },
  "002:brackett_boots": {
    "title": "Отпечаток каблука Брэкетта",
    "status": "pending",
    "kind": "footprint",
    "brief": "Отпечаток проверенной фотографии повреждённого каблука Брэкетта, без изображения живого подозреваемого."
  },
  "002:evacuation_route": {
    "title": "Маршрут эвакуации",
    "status": "pending",
    "kind": "map",
    "brief": "Условный исторический маршрут на схеме, без современного картографического интерфейса и без новых маршрутов."
  },
  "002:private_siding_map": {
    "title": "Схема частного отвода",
    "status": "approved",
    "kind": "map",
    "brief": "Зарисовка железнодорожного ответвления, простая схема рельсов, без дополнительных путей.",
    "path": "assets/detective-evidence/002/private_siding_map.webp",
    "sha256": "1f305f6d5b36a6c489ec4bd2cd691b484623b530e33ae9b58816097b548214b3",
    "width": 660,
    "height": 450,
    "origin": "reviewed-scene-detail",
    "source": "assets/case002/scenes/case002-c02-scene--mobile.webp",
    "sourceSha256": "4d56c26a865fb3507ccd29cf8f3a4d094d24ebc2cc918510c4e9b0ca7d9946a4",
    "crop": [
      0,
      340,
      720,
      890
    ]
  },
  "002:brackett_accounts": {
    "title": "Копия счетов Брэкетта",
    "status": "pending",
    "kind": "manifest",
    "brief": "Копия счетов, страницы бухгалтерской книги; не монеты и не вымышленные суммы."
  },
  "002:vale_guarantee": {
    "title": "Гарантия Гидеона Вейла",
    "status": "pending",
    "kind": "guarantee",
    "brief": "Материал досье о гарантии Вейла; условная карточка соглашения без выдуманной печати или подписи."
  },
  "002:public_contact": {
    "title": "Контакт Норы Келл",
    "status": "pending",
    "kind": "press",
    "brief": "Карточка контакта Норы Келл, без выдуманного адреса, номера телефона или содержания газетной статьи."
  },
  "002:family_protection": {
    "title": "Гарантия безопасности семьи",
    "status": "pending",
    "kind": "guarantee",
    "brief": "Карточка записи о гарантии безопасности семьи, без выдуманного документа или обещаний."
  },
  "002:mabel_confession": {
    "title": "Признание Мэйбл Кросс",
    "status": "pending",
    "kind": "statement",
    "brief": "Запись признания Мэйбл, рукописный лист, без новых фактов и без портрета."
  },
  "002:clerk_witness": {
    "title": "Показания ночного клерка",
    "status": "pending",
    "kind": "statement",
    "brief": "Записанные слова ночного клерка, лист свидетельства, без новых имён."
  },
  "003:glass": {
    "title": "Осколки и рама",
    "status": "approved",
    "kind": "photograph",
    "brief": "Нейтральная зарисовка разбитой оконной рамы и осколков снаружи; только наблюдаемое положение.",
    "fact": "Удар по раме изнутри; значительная часть стекла снаружи.",
    "path": "assets/detective-evidence/003/glass.webp",
    "sha256": "9c1bee874e96fa839b2e83ff71a64d98030cda4c7479cf223a6c5f50a1bc52db",
    "width": 660,
    "height": 450,
    "origin": "reviewed-scene-detail",
    "source": "assets/case003/scenes/case003-a02.webp",
    "sourceSha256": "ca6ffd089fe13005577ae0254452112080da07d57a3964833428e84f2b7cad6c",
    "crop": [
      0,
      260,
      720,
      750
    ]
  },
  "003:sound": {
    "title": "Порядок звуков",
    "status": "pending",
    "kind": "statement",
    "brief": "Карточка записанных показаний Нелл о тяжёлом стуке до звона стекла, без лица нападавшего.",
    "fact": "Нелл слышала тяжёлый стук раньше стекла. Лиц не видела."
  },
  "003:body": {
    "title": "Положение тела и стекла",
    "status": "pending",
    "kind": "document",
    "brief": "Схематическая запись осмотра: фартук с осколками, чистый участок пола и заметка врача. Без изображения трупа, крови или портрета вместо улики.",
    "fact": "Осколки на фартуке, чистый пол под телом. Врач отметил тяжёлую травму."
  },
  "003:safe": {
    "title": "Опись сейфа и корешки",
    "status": "pending",
    "kind": "manifest",
    "brief": "Опись сейфа и бумажные корешки с датами; не добавлять точных дат или новых номеров.",
    "fact": "Даты отправки вещей предшествуют ночи смерти."
  },
  "003:receipt": {
    "title": "Квитанция Клары",
    "status": "approved",
    "kind": "document",
    "brief": "Квитанция залога кольца Клары; не изображать возврат или поддельную подпись.",
    "fact": "Кольцо отдано в залог; Клара отрицает выдачу.",
    "path": "assets/detective-evidence/003/receipt.webp",
    "sha256": "a94dcc3c596b9c757ab7df6d61e37d1692318cff0017fd397d834ef23ce2b7cc",
    "width": 660,
    "height": 450,
    "origin": "individual-reviewed",
    "generatorId": "a2e1e948-e3a4-43e9-b93f-fd2bc7f62af3",
    "sourceSha256": "0d3daf725981e0f0d59bbe2a663f8ff5a923ee8a5acd4d93f4fd8b66affe1a3b"
  },
  "003:returnbook": {
    "title": "Книга возвратов",
    "status": "pending",
    "kind": "manifest",
    "brief": "Открытая книга возвратов, читаемые только подтверждённые №47 и К. Хейт.",
    "fact": "Номер 47: запись возврата и подпись К. Хейт."
  },
  "003:repair": {
    "title": "Ремонтная запись",
    "status": "approved",
    "kind": "document",
    "brief": "Ремонтная запись с карандашным эскизом кольца и косой царапиной; без утверждения о владельце.",
    "fact": "Косая царапина на кольце и повторный ремонт после заявленной выдачи.",
    "path": "assets/detective-evidence/003/repair.webp",
    "sha256": "19157d240b0b9186876a2bd09e105d63d4cccdaabeb0570c65e6ef89d13953a4",
    "width": 660,
    "height": 450,
    "origin": "reviewed-scene-detail",
    "source": "assets/case003/scenes/case003-b04.webp",
    "sourceSha256": "5d2bc9aac4e0ee6944a07470c728c6c893122e08d11446846b666632bb9ebd66",
    "crop": [
      0,
      370,
      720,
      861
    ]
  },
  "003:invoice": {
    "title": "Накладная Дарна",
    "status": "pending",
    "kind": "manifest",
    "brief": "Накладная Дарна с номером старого заказа 47, остальные строки условные.",
    "fact": "Партия Дарна содержит номера старых заказов, включая 47."
  },
  "003:note": {
    "title": "Контрольная копия Коула",
    "status": "approved",
    "kind": "document",
    "brief": "Контрольная копия Коула: список и пометы о невыдаче, не личное письмо или портрет.",
    "fact": "Коул сверял наличие вещей; у заявленных возвратов пометы о невыдаче.",
    "path": "assets/detective-evidence/003/note.webp",
    "sha256": "49f9514f45e2e8324f4ba8c63524d594d8fb9786cf15f704e1e71078d028f3c4",
    "width": 660,
    "height": 450,
    "origin": "reviewed-scene-detail",
    "source": "assets/case003/scenes/case003-c01.webp",
    "sourceSha256": "2abd649fe23fbc804182c5347899a532619261445417d3c1161aed6344d6cfa3",
    "crop": [
      0,
      290,
      720,
      781
    ]
  },
  "003:ida": {
    "title": "Отдельная ведомость Иды",
    "status": "pending",
    "kind": "manifest",
    "brief": "Отдельная личная ведомость Иды, рукописные пометы; отличить от книги возвратов.",
    "fact": "В личной ведомости Иды независимые пометы о невыданных заказах."
  },
  "003:key": {
    "title": "Журнал ключей",
    "status": "pending",
    "kind": "manifest",
    "brief": "Журнал выдачи ключей, не отдельный ключ; запись получения до закрытия, без доказательства присутствия.",
    "fact": "Восс получал ключ до закрытия; один ключ не доказывает присутствие."
  },
  "003:watch": {
    "title": "Журнал дежурства",
    "status": "approved",
    "kind": "manifest",
    "brief": "Журнал дежурства, запись о приходе после девяти, не часы.",
    "fact": "Дежурный записал приход Восса после девяти и разговор у верстака.",
    "path": "assets/detective-evidence/003/watch.webp",
    "sha256": "a453befe5e42477940212653a2fc489d86a59d78d8bd137de61ea8fbe62c38d9",
    "width": 660,
    "height": 450,
    "origin": "reviewed-scene-detail",
    "source": "assets/case003/scenes/case003-b08.webp",
    "sourceSha256": "4dc1425c92b28fa3837460daa201ff93abd1a8f59c542da43ed6884f25a47902",
    "crop": [
      200,
      360,
      625,
      650
    ]
  },
  "003:marsh": {
    "title": "Показания Марша",
    "status": "pending",
    "kind": "statement",
    "brief": "Записанные показания Марша, без реконструкции самого удара.",
    "fact": "Марш видел приход и уход Восса, слышал спор и удар, но не видел самого удара."
  },
  "003:trace": {
    "title": "След на прижиме",
    "status": "approved",
    "kind": "seal",
    "brief": "Крупный вид скола оттиска и небольшого фрагмента сургуча на прижиме; не показывать орудие как доказанный факт убийства.",
    "fact": "Скол оттиска папки Восса совпадает с фрагментом сургуча на прижиме.",
    "path": "assets/detective-evidence/003/trace.webp",
    "sha256": "144e2beaf7659b09fda062d0826dcdcc213dc6b67ee2abd8ab676b96d9fbea7f",
    "width": 660,
    "height": 450,
    "origin": "reviewed-scene-detail",
    "source": "assets/case003/scenes/case003-d02.webp",
    "sourceSha256": "ae6f251ab5b22407b489f7ffe0a9555f253e6b426b10c3e72c29f23b49ee9bdd",
    "crop": [
      0,
      398,
      720,
      889
    ]
  },
  "003:voss": {
    "title": "Расписка поставщика",
    "status": "pending",
    "kind": "document",
    "brief": "Расписка поставщика о передаче прижима, условные поля, без придуманной подписи.",
    "fact": "Поставщик фиксировал передачу прижима Воссу для встречи с Коулом к девяти."
  },
  "003:alibi": {
    "title": "Расписка и слова Нелл",
    "status": "pending",
    "kind": "statement",
    "brief": "Расписка и отдельная запись слов Нелл о Белле, без новых временных отметок.",
    "fact": "Слова Нелл и расписка помещают Белла в её лавке во время предполагаемого убийства."
  },
  "003:parcel": {
    "title": "Приметы найденных вещей",
    "status": "approved",
    "kind": "document",
    "brief": "Кольцо с косой царапиной, карманные часы с неровными буквами, фрагмент ящика с номером партии; не утверждать принадлежность.",
    "fact": "Кольцо с косой царапиной, часы с неровными буквами, номер партии на ящике.",
    "path": "assets/detective-evidence/003/parcel.webp",
    "sha256": "0c98278cd0361902d1ffbbf2249c63949e9de11c8891b0fe6370e463cf1e9e72",
    "width": 660,
    "height": 450,
    "origin": "reviewed-scene-detail",
    "source": "assets/case003/scenes/case003-e02.webp",
    "sourceSha256": "d19aeba29018e6e80f3ebd8608da452947a1a9772798da1ee4b4dfc2cfbbddd1",
    "crop": [
      0,
      409,
      720,
      900
    ]
  },
  "003:owner": {
    "title": "Описание часов владельцем",
    "status": "pending",
    "kind": "statement",
    "brief": "Запись независимого описания владельца: карандашный эскиз крышки часов с неровными Р и М.",
    "fact": "Владелец заранее описал неровные буквы Р и М на крышке часов."
  },
  "003:contract": {
    "title": "Договор хранения",
    "status": "approved",
    "kind": "document",
    "brief": "Договор хранения с визуально раздельными полями приёма и выдачи; без выдуманных условий.",
    "fact": "Приём на хранение и выдача требуют разных подтверждений.",
    "path": "assets/detective-evidence/003/contract.webp",
    "sha256": "779a7b314a2f4371dd9d0fe41e415f0a4c7e94b0938f07746a7c109eba9a11d8",
    "width": 660,
    "height": 450,
    "origin": "reviewed-scene-detail",
    "source": "assets/case003/scenes/case003-b02.webp",
    "sourceSha256": "fe3c8e8fd118f54ebe1dd8554a38bca8a837a8adb543fecead97c0d9fe56f703",
    "crop": [
      75,
      350,
      720,
      790
    ]
  },
  "003:transfer": {
    "title": "Корешок перевозчика",
    "status": "pending",
    "kind": "document",
    "brief": "Корешок перевозчика: номер партии, дата и получатель Дарн, без придуманных точных номеров.",
    "fact": "Перевозчик фиксировал номер партии, дату и получателя Дарна."
  },
  "003:cuff": {
    "title": "Сопоставление ткани",
    "status": "pending",
    "kind": "photograph",
    "brief": "Два фрагмента ткани, сопоставленные по краям разрыва; нейтральный крупный план без тела.",
    "fact": "Край обрывка из руки Коула совпадает с разрывом манжеты Восса."
  }
};
 for(const row of Object.values(records)){if(row.crop)Object.freeze(row.crop);Object.freeze(row);}
 Object.freeze(records);
 function get(caseId,id){
  const key=caseId+":"+id;
  return Object.hasOwn(records,key)?records[key]:null;
 }
 function create(caseId,id,{base="",fallback,doc=typeof document!=="undefined"?document:null}={}){
  const row=get(caseId,id);
  if(!row||!doc)throw Error("Unknown evidence illustration: "+caseId+":"+id);
  function decorate(el,status){
   el.classList.add("detective-evidence-media");
   el.dataset.artStatus=status;
   el.dataset.artCase=caseId;
   el.dataset.artId=id;
   el.setAttribute("aria-hidden","true");
   if(status!=="approved")el.setAttribute("title","Условное изображение материала");
   return el;
  }
  function substitute(){
   const el=fallback?.(row)||doc.createElement("span");
   if(!el.childNodes.length&&!el.getAttribute("src"))el.textContent="ДОСЬЕ";
   return decorate(el,"schematic");
  }
  if(row.status!=="approved")return substitute();
  const img=doc.createElement("img");
  img.alt="";img.draggable=false;img.loading=caseId==="001"?"eager":"lazy";
  img.addEventListener("error",()=>{
   const next=substitute();
   for(const cls of img.classList)next.classList.add(cls);
   if(img.parentNode)img.replaceWith(next);
  },{once:true});
  img.src=base+row.path;
  return decorate(img,"approved");
 }
 return Object.freeze({records,get,create});
});
