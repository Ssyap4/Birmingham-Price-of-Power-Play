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
    "status": "approved",
    "kind": "manifest",
    "brief": "Копия журнала стрелочного поста, рукописные строки времени и движения; не циферблат.",
    "path": "assets/detective-evidence/002/points_log.webp",
    "sha256": "74fe6e65cc930c08cb895f7b5f0a9e9898c9c1720677d741803ef887d9a104e5",
    "width": 660,
    "height": 450,
    "origin": "individual-reviewed",
    "generator": "openai-imagegen",
    "generatorOutput": "exec-823277b5-0c44-437a-8640-a28580a0ebbf.png",
    "sourceSha256": "c3586263b38d3a53c0a5d9129be21d1f4f6b9f77ebee4d64466cc71272d9d072",
    "gitBlobSha1": "1db36a224b0ff74f7c21aae1ea1905caf80570bb"
  },
  "002:seal_scrap": {
    "title": "Обрывок пломбы вагона",
    "status": "approved",
    "kind": "photograph",
    "brief": "Небольшой чёрно-белый снимок фрагмента вагонной пломбы на нейтральной поверхности, не целая пломба.",
    "path": "assets/detective-evidence/002/seal_scrap.webp",
    "sha256": "294fa5a8bd464a6d2f6fef4afa98c31bb1a6a80556fc0158a50c32c1193f7544",
    "width": 660,
    "height": 450,
    "origin": "individual-reviewed",
    "generator": "openai-imagegen",
    "generatorOutput": "exec-c0659ae1-4f06-4b55-a44e-b7ee243ceaf7.png",
    "sourceSha256": "77911b3a61f7f8e997f530947d30d92af882156f8805ac6c0146a11968d34c74",
    "gitBlobSha1": "aba512c49da39dea1e9f2055b5a0cd4d2b43331f"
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
    "status": "approved",
    "kind": "photograph",
    "brief": "Бумажная фиксация меловой пометки на грузе, фактура мела; не сам кусок мела.",
    "path": "assets/detective-evidence/002/freight_chalk.webp",
    "sha256": "4bb9f4c13f5389ad8059a52acfe8f5cf43227b122f28460baa4a7a257cba3012",
    "width": 660,
    "height": 450,
    "origin": "individual-reviewed",
    "generator": "openai-imagegen",
    "generatorOutput": "exec-afb02c1c-005a-4d74-ac56-2238e96ba17b.png",
    "sourceSha256": "e878cae1d92971880131a2fefc5cb092f0ce51cdd1df181117059d8164c6f151",
    "gitBlobSha1": "935dce0ac19ce10f3e53691daceede82f4a83a53"
  },
  "002:pressure_log": {
    "title": "Журнал давления на заводе",
    "status": "approved",
    "kind": "manifest",
    "brief": "Копия технического журнала давления, линованные таблицы показаний; не манометр.",
    "path": "assets/detective-evidence/002/pressure_log.webp",
    "sha256": "ab3e3bab642b1dae8a523ba0183c5063cb907e831dba803d5ee6616762f6afb3",
    "width": 660,
    "height": 450,
    "origin": "individual-reviewed",
    "generator": "openai-imagegen",
    "generatorOutput": "exec-eaca7c29-812b-49d2-86a9-c62dda91566d.png",
    "sourceSha256": "5b43feee182ab0bd2f5513de0a22c113f4664019d4fe618526c671d83fd0f8d5",
    "gitBlobSha1": "4febc3873a6ffe0a3d502c2c264b54d648b929b8"
  },
  "002:valve_photo": {
    "title": "Фотография защитного клапана",
    "status": "approved",
    "kind": "photograph",
    "brief": "Отпечаток фотографии промышленного защитного клапана; не современное оборудование.",
    "path": "assets/detective-evidence/002/valve_photo.webp",
    "sha256": "9b53ba9214333eb97579bb513a23d3f478ff9a717778a1c12f0a9c4b46cb39d4",
    "width": 660,
    "height": 450,
    "origin": "individual-reviewed",
    "generator": "openai-imagegen",
    "generatorOutput": "exec-136f6297-1d07-4be6-980b-9859d9ee948e.png",
    "sourceSha256": "44957781eb91c2fdebf105afa74ae4157669e1d8bb16b38e3d4b758cfe29b6ac",
    "gitBlobSha1": "0912241367b33369113105a7971dacaccc798544"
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
    "status": "approved",
    "kind": "document",
    "brief": "Копия реестра работников, страницы с колонками, без вымышленных имён или чисел погибших.",
    "path": "assets/detective-evidence/002/victim_register.webp",
    "sha256": "3693d63b755b09d0041c28af70d24926d45f450ed6e1ab6bfea680a4df1041da",
    "width": 660,
    "height": 450,
    "origin": "individual-reviewed",
    "generator": "openai-imagegen",
    "generatorOutput": "exec-8581922d-6f4c-453f-afc2-69299cece44b.png",
    "sourceSha256": "d693a3f691b6d7dead7a901bc4c05529d31c3b07f1ef9e14c0b0307719f17d59",
    "gitBlobSha1": "2d0dde1773a4ef6bb44ae0e0acac74e4509ebcee"
  },
  "002:ada_statement": {
    "title": "Показания Ады Уэбб",
    "status": "approved",
    "kind": "statement",
    "brief": "Записанные показания Ады Уэбб, бумажная карточка свидетельства, без портрета или дополнительной подписи.",
    "path": "assets/detective-evidence/002/ada_statement.webp",
    "sha256": "1a0d8427f270b2361c0d6eb89e392441d2cd026a967d035521c979b009cc815b",
    "width": 660,
    "height": 450,
    "origin": "individual-reviewed",
    "generator": "openai-imagegen",
    "generatorOutput": "exec-67271b2f-8e16-40f0-bf2f-6aefc7df10d5.png",
    "sourceSha256": "e9f5c70dcd7b485583e5d72ae8a85547469424dc8517a0bcceed662f56dd0764",
    "gitBlobSha1": "b6fefcb90740eefeb50f9ffa592914088aae692e"
  },
  "002:mercer_signed_statement": {
    "title": "Подписанные показания Мерсера",
    "status": "approved",
    "kind": "statement",
    "brief": "Подписанные показания Мерсера, лист с рукописной подписью, без добавления новых сведений.",
    "path": "assets/detective-evidence/002/mercer_signed_statement.webp",
    "sha256": "24de271d1a4b58c5f5cc867890247465c3cb9fe2d8c170275d1512b4ab83cd40",
    "width": 660,
    "height": 450,
    "origin": "individual-reviewed",
    "generator": "openai-imagegen",
    "generatorOutput": "exec-57ee51f2-8a76-469a-8aae-fa05273ed2b3.png",
    "sourceSha256": "bf9310105999b730ea3a5fcd404ad92dfdd08675388c0cfd8f67bcd6a40cc264",
    "gitBlobSha1": "7dc33ce878ddf35c470f242138711a4b82a3f59b"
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
    "sha256": "cfad91a68d56cd130cd448bdc2152f9453242e37e823ee9fd5cd44f495a9f7b3",
    "width": 660,
    "height": 450,
    "origin": "individual-reviewed",
    "sourceSha256": "60c425498b258f8b5cd356c97ef5ce06652f2d40f0c660d2a630aef18ec6e2bf",
    "generator": "openai-imagegen",
    "generatorOutput": "exec-3fb864a9-4bdb-4cbb-bf25-afb8e79f9227.png",
    "gitBlobSha1": "29586cc8b3adde6a9f2c4ad94b59ccaaf4b74b73"
  },
  "002:brackett_wire": {
    "title": "Заверенная телеграмма Брэкетта",
    "status": "approved",
    "kind": "telegraph",
    "brief": "Заверенная копия зарегистрированной телеграммы, исторический формуляр; не анонимная записка.",
    "path": "assets/detective-evidence/002/brackett_wire.webp",
    "sha256": "95b5d681119fe6fad340d0bf6fc56dba8119e667cf51b05ff5c456af1fe4ca87",
    "width": 660,
    "height": 450,
    "origin": "individual-reviewed",
    "generator": "openai-imagegen",
    "generatorOutput": "exec-db450b16-2e55-452e-9cd9-89b09d26c932.png",
    "sourceSha256": "617ab4810c187ddb518f4314010678f44425c260405e61eae67978eeca6dab46",
    "gitBlobSha1": "4e15b623c4a36f66a39023b24b33451e401fbf1b"
  },
  "002:bridge_witness": {
    "title": "Показания сторожа у моста",
    "status": "approved",
    "kind": "statement",
    "brief": "Запись показаний сторожа у моста, лист свидетельства; не портрет и не реконструкция убийства.",
    "path": "assets/detective-evidence/002/bridge_witness.webp",
    "sha256": "efc0a3d2e8a8fc7e6387b0a3672080055e3ef0473115709789219cde3374d9ad",
    "width": 660,
    "height": 450,
    "origin": "individual-reviewed",
    "generator": "openai-imagegen",
    "generatorOutput": "exec-9bd2af60-116f-4302-b985-30f1d7441ad4.png",
    "sourceSha256": "171f37f44d065311745262409d4814d277dc54833a1a7afcfa6db18092bcc444",
    "gitBlobSha1": "8ed694f9f691767c6ca009368e068f08949577e8"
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
    "status": "approved",
    "kind": "footprint",
    "brief": "Отпечаток проверенной фотографии повреждённого каблука Брэкетта, без изображения живого подозреваемого.",
    "path": "assets/detective-evidence/002/brackett_boots.webp",
    "sha256": "da9ba36bba1e8b14eb1fab9ba92c1627e2a37d14fdc17f2a1667d043087490b3",
    "width": 660,
    "height": 450,
    "origin": "individual-reviewed",
    "generator": "openai-imagegen",
    "generatorOutput": "exec-81e4c863-ea02-4bed-af98-7d5bf23b6361.png",
    "sourceSha256": "4b66ae7bd3acc4445963191497189102aa738e9afed82a7fe5f9e0dce75d28c0",
    "gitBlobSha1": "01364943762fc856f87fb70200e20794508686f2"
  },
  "002:evacuation_route": {
    "title": "Маршрут эвакуации",
    "status": "approved",
    "kind": "map",
    "brief": "Условный исторический маршрут на схеме, без современного картографического интерфейса и без новых маршрутов.",
    "path": "assets/detective-evidence/002/evacuation_route.webp",
    "sha256": "1d647fb7b736256b60c0ce985ddcde1fcb36ece458e60d7215f1dc0285b19823",
    "width": 660,
    "height": 450,
    "origin": "individual-reviewed",
    "generator": "openai-imagegen",
    "generatorOutput": "exec-5fc16b52-f218-44e2-b1d4-04ebff776861.png",
    "sourceSha256": "cd5368ddbfd797b61e58d466dfe0083fd634aa3cc4554d034d9a6889294a56ea",
    "gitBlobSha1": "2ab346269d396cfad30f5b341eb899836ade75ae"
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
    "status": "approved",
    "kind": "manifest",
    "brief": "Копия счетов, страницы бухгалтерской книги; не монеты и не вымышленные суммы.",
    "path": "assets/detective-evidence/002/brackett_accounts.webp",
    "sha256": "afbc9c64d7f541f73d6831dc09af10f2a903cfaeaec6de47f73b56f9503d78a9",
    "width": 660,
    "height": 450,
    "origin": "individual-reviewed",
    "generator": "openai-imagegen",
    "generatorOutput": "exec-af78f6ed-7a9e-4f52-b2e5-3cb70945f19c.png",
    "sourceSha256": "cbd1b091c558330eca062914a13bc831aa9ab380705e000e3db39c77556b386a",
    "gitBlobSha1": "c853ec071faca4e5a11aaab8b985cfa981541a75"
  },
  "002:vale_guarantee": {
    "title": "Гарантия Гидеона Вейла",
    "status": "approved",
    "kind": "guarantee",
    "brief": "Материал досье о гарантии Вейла; условная карточка соглашения без выдуманной печати или подписи.",
    "path": "assets/detective-evidence/002/vale_guarantee.webp",
    "sha256": "134f213cc32f9b99c6de8e210d340936a7845496472421e6bc3291f93d9662cf",
    "width": 660,
    "height": 450,
    "origin": "individual-reviewed",
    "generator": "openai-imagegen",
    "generatorOutput": "exec-ebfe70e8-1127-47c9-a8bd-e0df23b25e7f.png",
    "sourceSha256": "f3759753cf125f516eb960daf239f4d13435d05a80aefb6a09814a0db7cdf759",
    "gitBlobSha1": "c632fd1702c044a4789c1436934dbbd7241d48fb"
  },
  "002:public_contact": {
    "title": "Контакт Норы Келл",
    "status": "approved",
    "kind": "press",
    "brief": "Карточка контакта Норы Келл, без выдуманного адреса, номера телефона или содержания газетной статьи.",
    "path": "assets/detective-evidence/002/public_contact.webp",
    "sha256": "9b354f0532f330361ef3b6bbc954794d4a55f89f1493cc6a46b34fa4ba44fe7c",
    "width": 660,
    "height": 450,
    "origin": "individual-reviewed",
    "generator": "openai-imagegen",
    "generatorOutput": "exec-bf0bf04d-0340-4c37-9493-ab58f6c4613e.png",
    "sourceSha256": "f2448fa4b4ec0adc62711958fac79b9fa6fdb408ff39d225bceb2fe13c8f6564",
    "gitBlobSha1": "63131ea1a00319264f92eee22e12990fbe18ddae"
  },
  "002:family_protection": {
    "title": "Гарантия безопасности семьи",
    "status": "approved",
    "kind": "guarantee",
    "brief": "Карточка записи о гарантии безопасности семьи, без выдуманного документа или обещаний.",
    "path": "assets/detective-evidence/002/family_protection.webp",
    "sha256": "6dcb91740725f9fca586a22af67781cf39a59e0baf9326bd21e013d74daaf6a4",
    "width": 660,
    "height": 450,
    "origin": "individual-reviewed",
    "generator": "openai-imagegen",
    "generatorOutput": "exec-532b4268-b6a4-45f0-b578-c3a56add0db3.png",
    "sourceSha256": "288bbb95b3f50adc09689d105b5154d0f94a3c210166837ba1e0a607fc2f995a",
    "gitBlobSha1": "4cdc207290ae847a93f8e5066260a9d408261ec2"
  },
  "002:mabel_confession": {
    "title": "Признание Мэйбл Кросс",
    "status": "approved",
    "kind": "statement",
    "brief": "Запись признания Мэйбл, рукописный лист, без новых фактов и без портрета.",
    "path": "assets/detective-evidence/002/mabel_confession.webp",
    "sha256": "f71eae534726edbd2ec09d97b9fe87eccc76b7a1f32eb6dfccac55e35a44f13b",
    "width": 660,
    "height": 450,
    "origin": "individual-reviewed",
    "generator": "openai-imagegen",
    "generatorOutput": "exec-5b55260f-2c53-420a-b987-d8423dc6e47c.png",
    "sourceSha256": "ef1dad11d64a1ddacae79f56c36962371ceef3cebda56794d3a5ffd11ee4d9a0",
    "gitBlobSha1": "bfdcafa0d4eff2ab965a8fe795248fbab7fb8dea"
  },
  "002:clerk_witness": {
    "title": "Показания ночного клерка",
    "status": "approved",
    "kind": "statement",
    "brief": "Записанные слова ночного клерка, лист свидетельства, без новых имён.",
    "path": "assets/detective-evidence/002/clerk_witness.webp",
    "sha256": "4a35e399e41d6da35b04f822af96d14ad5115a2577a8f6d2b095ef804cfe445a",
    "width": 660,
    "height": 450,
    "origin": "individual-reviewed",
    "generator": "openai-imagegen",
    "generatorOutput": "exec-0860989d-c72b-4ac3-b8e6-48c42a41ac3f.png",
    "sourceSha256": "e10ff3bc68aa12171444963bb8fdc91ab18b59509fee191aa26651d697f93016",
    "gitBlobSha1": "0481d0e0313d188c1ae2e2756520f768fe96dc75"
  },
  "003:glass": {
    "title": "Осколки и рама",
    "status": "approved",
    "kind": "photograph",
    "brief": "Нейтральная зарисовка разбитой оконной рамы и осколков снаружи; только наблюдаемое положение.",
    "fact": "Удар по раме изнутри; значительная часть стекла снаружи.",
    "path": "assets/detective-evidence/003/glass.webp",
    "sha256": "78ee61727f83c5ec59fb42f81479d9edc97fecdcd0f21cdf73b8f312b68b761f",
    "width": 660,
    "height": 450,
    "origin": "reviewed-scene-detail",
    "source": "assets/case003/scenes/case003-a02.webp",
    "sourceSha256": "ca6ffd089fe13005577ae0254452112080da07d57a3964833428e84f2b7cad6c",
    "crop": [
      0,
      470,
      660,
      900
    ]
  },
  "003:sound": {
    "title": "Порядок звуков",
    "status": "approved",
    "kind": "statement",
    "brief": "Карточка записанных показаний Нелл о тяжёлом стуке до звона стекла, без лица нападавшего.",
    "fact": "Нелл слышала тяжёлый стук раньше стекла. Лиц не видела.",
    "path": "assets/detective-evidence/003/sound.webp",
    "sha256": "9afa2212e1d6b8bd63bea765b19276e2153620eb5a432ec581d040902a2a2b9e",
    "width": 660,
    "height": 450,
    "origin": "individual-reviewed",
    "generator": "openai-imagegen",
    "generatorOutput": "exec-d668931a-a0e4-4f77-89e9-56af9836a934.png",
    "sourceSha256": "10d9869f452210ac226bb2fecdb3ca2d03555220d10e6502959da3a6e9b09e41",
    "gitBlobSha1": "c259ffaf05f18cef6ea7708f7c8f00bcf43f43a6"
  },
  "003:body": {
    "title": "Положение тела и стекла",
    "status": "approved",
    "kind": "document",
    "brief": "Схематическая запись осмотра: фартук с осколками, чистый участок пола и заметка врача. Без изображения трупа, крови или портрета вместо улики.",
    "fact": "Осколки на фартуке, чистый пол под телом. Врач отметил тяжёлую травму.",
    "path": "assets/detective-evidence/003/body.webp",
    "sha256": "5472bab19176fb87906e50aa96e4438e20087fb25b6dda536e47779ca2020cf3",
    "width": 660,
    "height": 450,
    "origin": "individual-reviewed",
    "generator": "openai-imagegen",
    "generatorOutput": "exec-67680b48-49ee-4edf-bae0-3039840df253.png",
    "sourceSha256": "f26fed3ce1404a9d4f90d7575573e7ae3b3d4bccd6940496de6a30d979df7d8d",
    "gitBlobSha1": "dd74b852badf21f177ae1ce6c92378e688b2c422"
  },
  "003:safe": {
    "title": "Опись сейфа и корешки",
    "status": "approved",
    "kind": "manifest",
    "brief": "Опись сейфа и бумажные корешки с датами; не добавлять точных дат или новых номеров.",
    "fact": "Даты отправки вещей предшествуют ночи смерти.",
    "path": "assets/detective-evidence/003/safe.webp",
    "sha256": "35c43197f5ed71ffed4c179e425a530b8fd5c7b734e705a50714a3aa43ade982",
    "width": 660,
    "height": 450,
    "origin": "individual-reviewed",
    "generator": "openai-imagegen",
    "generatorOutput": "exec-8059a4d3-47f3-4c70-9e5a-6951fe24819a.png",
    "sourceSha256": "33058c79b726a89b116ca16b21310b836ce8473e1d9a51c4e90d4ac8956ca7af",
    "gitBlobSha1": "add759c1cc17ced3254a321e14d3ff22374e7d1f"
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
    "status": "approved",
    "kind": "manifest",
    "brief": "Открытая книга возвратов, читаемые только подтверждённые №47 и К. Хейт.",
    "fact": "Номер 47: запись возврата и подпись К. Хейт.",
    "path": "assets/detective-evidence/003/returnbook.webp",
    "sha256": "9aa6bd0ec5341d73f3d41261bce24373a0e244c633df19c22301683410b55c5e",
    "width": 660,
    "height": 450,
    "origin": "individual-reviewed",
    "generator": "openai-imagegen",
    "generatorOutput": "exec-f4ca524b-c6c1-4428-b29c-4fd414de7bad.png",
    "sourceSha256": "422dc2dbfc1f732b79b259147d0fc29da294dd04ac42bb138a9a2989b8b8bad8",
    "gitBlobSha1": "89aa3e86ca1ccb8264c824ea0d813774705b58d8"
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
    "status": "approved",
    "kind": "manifest",
    "brief": "Накладная Дарна с номером старого заказа 47, остальные строки условные.",
    "fact": "Партия Дарна содержит номера старых заказов, включая 47.",
    "path": "assets/detective-evidence/003/invoice.webp",
    "sha256": "e3c4a6b25237a30014d27f30fee27959345b9f4df24c8c5b49bc83759c984910",
    "width": 660,
    "height": 450,
    "origin": "individual-reviewed",
    "generator": "openai-imagegen",
    "generatorOutput": "exec-45e78233-46a3-43fc-8f92-31ccaa7086a3.png",
    "sourceSha256": "535e496f0e6311742dd3c4565b83c42e1127bb7a5a9aa9870ed66c014661908c",
    "gitBlobSha1": "4200299eb6cc81b384a64e613bc3dbc8063df9a5"
  },
  "003:note": {
    "title": "Контрольная копия Коула",
    "status": "approved",
    "kind": "document",
    "brief": "Контрольная копия Коула: список и пометы о невыдаче, не личное письмо или портрет.",
    "fact": "Коул сверял наличие вещей; у заявленных возвратов пометы о невыдаче.",
    "path": "assets/detective-evidence/003/note.webp",
    "sha256": "f0de7619ec07eca4f0bc9bfc63039f6e0ff878137609677764ee40d588633bde",
    "width": 660,
    "height": 450,
    "origin": "individual-reviewed",
    "sourceSha256": "7a0bed7efa7fc2b18c211fd9944dc9b3b06d6aa2371e78771d817a20f1ecf8a4",
    "generator": "openai-imagegen",
    "generatorOutput": "exec-9c88b4de-9396-4035-a29c-99dbd70095ea.png",
    "gitBlobSha1": "e8104078600366d484c84dcbfdbbe02dc14006e0"
  },
  "003:ida": {
    "title": "Отдельная ведомость Иды",
    "status": "approved",
    "kind": "manifest",
    "brief": "Отдельная личная ведомость Иды, рукописные пометы; отличить от книги возвратов.",
    "fact": "В личной ведомости Иды независимые пометы о невыданных заказах.",
    "path": "assets/detective-evidence/003/ida.webp",
    "sha256": "3f131be52d0ea389daeeb8f013c87d6c63c28c230e291dbe6da0327edca7126b",
    "width": 660,
    "height": 450,
    "origin": "individual-reviewed",
    "generator": "openai-imagegen",
    "generatorOutput": "exec-65ab11b7-479b-4afd-8df1-ea77434834bc.png",
    "sourceSha256": "44713f6a4ae08da7ee922843482cdf695545fc8dd190a17fa22488e0a3ab8a80",
    "gitBlobSha1": "efcf34a29abb09cbc3889a9f9b0d34143f547d5d"
  },
  "003:key": {
    "title": "Журнал ключей",
    "status": "approved",
    "kind": "manifest",
    "brief": "Журнал выдачи ключей, не отдельный ключ; запись получения до закрытия, без доказательства присутствия.",
    "fact": "Восс получал ключ до закрытия; один ключ не доказывает присутствие.",
    "path": "assets/detective-evidence/003/key.webp",
    "sha256": "5c9524c0c40486765e8e5a7db014d2300415895d5728e86397dae1214cd18270",
    "width": 660,
    "height": 450,
    "origin": "individual-reviewed",
    "generator": "openai-imagegen",
    "generatorOutput": "exec-ce2b8eb0-f37d-4dbb-a4fe-41f89cd48299.png",
    "sourceSha256": "894aa0994030fecc97bfeaca873b1593d64c6a6930ce70a2b9aef1cd403b0798",
    "gitBlobSha1": "e3c32fdf45b4e889bb48dd6839be66a769332d13"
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
    "status": "approved",
    "kind": "statement",
    "brief": "Записанные показания Марша, без реконструкции самого удара.",
    "fact": "Марш видел приход и уход Восса, слышал спор и удар, но не видел самого удара.",
    "path": "assets/detective-evidence/003/marsh.webp",
    "sha256": "4a50d7e20720b68d24db216c8564e3096f9f1cd4a8d26d30d4d55438df731143",
    "width": 660,
    "height": 450,
    "origin": "individual-reviewed",
    "generator": "openai-imagegen",
    "generatorOutput": "exec-0290e023-b0ca-4449-aae8-c8d5c342f0bc.png",
    "sourceSha256": "75173008bd3f7f677a97c00eb750611af9519750fac026773278a61b6bdd5040",
    "gitBlobSha1": "ee0b73631a60e0e6b5b19894377bfb5a7f4e16a7"
  },
  "003:trace": {
    "title": "След на прижиме",
    "status": "approved",
    "kind": "seal",
    "brief": "Крупный вид скола оттиска и небольшого фрагмента сургуча на прижиме; не показывать орудие как доказанный факт убийства.",
    "fact": "Скол оттиска папки Восса совпадает с фрагментом сургуча на прижиме.",
    "path": "assets/detective-evidence/003/trace.webp",
    "sha256": "c9ae36f15cdd2bbf5f612b254b31c462454b80ea6e538531afcb963d622c50fc",
    "width": 660,
    "height": 450,
    "origin": "reviewed-scene-detail",
    "source": "assets/case003/scenes/case003-d02.webp",
    "sourceSha256": "ae6f251ab5b22407b489f7ffe0a9555f253e6b426b10c3e72c29f23b49ee9bdd",
    "crop": [
      32,
      510,
      472,
      810
    ]
  },
  "003:voss": {
    "title": "Расписка поставщика",
    "status": "approved",
    "kind": "document",
    "brief": "Расписка поставщика о передаче прижима, условные поля, без придуманной подписи.",
    "fact": "Поставщик фиксировал передачу прижима Воссу для встречи с Коулом к девяти.",
    "path": "assets/detective-evidence/003/voss.webp",
    "sha256": "4b3e128af364c2042210b25ef5c0ca7b7bc6b8e5d44c86e3fd2c4a6c3903e978",
    "width": 660,
    "height": 450,
    "origin": "individual-reviewed",
    "generator": "openai-imagegen",
    "generatorOutput": "exec-f5cdd72b-6910-48e9-8cbe-ec84c4f3b86b.png",
    "sourceSha256": "d2e479a868250b077ed1333e2dd3daf3f1e33a42396e9f9f06eee400099d0036",
    "gitBlobSha1": "c5d2ea3fd4538aa60db1736d55b29121c371347e"
  },
  "003:alibi": {
    "title": "Расписка и слова Нелл",
    "status": "approved",
    "kind": "statement",
    "brief": "Расписка и отдельная запись слов Нелл о Белле, без новых временных отметок.",
    "fact": "Слова Нелл и расписка помещают Белла в её лавке во время предполагаемого убийства.",
    "path": "assets/detective-evidence/003/alibi.webp",
    "sha256": "9995215d9412b78365409deb4a404ea68804520f448284aa6635d9b90c560093",
    "width": 660,
    "height": 450,
    "origin": "individual-reviewed",
    "generator": "openai-imagegen",
    "generatorOutput": "exec-5c64cf34-41e9-440a-b8db-b0fbb0723ae9.png",
    "sourceSha256": "b92f75e98789fddc9c3db407df9e619a5b5b38a6c8533f3bd1adcb3135e99f88",
    "gitBlobSha1": "92556c4ef0805791d1879b5ed02ff483b2784ba2"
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
    "status": "approved",
    "kind": "statement",
    "brief": "Запись независимого описания владельца: карандашный эскиз крышки часов с неровными Р и М.",
    "fact": "Владелец заранее описал неровные буквы Р и М на крышке часов.",
    "path": "assets/detective-evidence/003/owner.webp",
    "sha256": "8d424d66125bf74e0882bafefd2ac3c07a4d81f1ccc8a9e24a8787d099908d5b",
    "width": 660,
    "height": 450,
    "origin": "individual-reviewed",
    "generator": "openai-imagegen",
    "generatorOutput": "exec-8a1de9dc-3ee2-4abb-8500-f2a639e3a201.png",
    "sourceSha256": "9e7f4e4748905b33650eb7c73929795e9ea95e1597ab05ea6af03763c235687e",
    "gitBlobSha1": "ccf56b72c602f41aed7d8d62a38f1860267ff3b3"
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
    "status": "approved",
    "kind": "document",
    "brief": "Корешок перевозчика: номер партии, дата и получатель Дарн, без придуманных точных номеров.",
    "fact": "Перевозчик фиксировал номер партии, дату и получателя Дарна.",
    "path": "assets/detective-evidence/003/transfer.webp",
    "sha256": "b59fa8f5a0634d392c14ed02398eaec9c9653e782ba620d440b2ef9aae685261",
    "width": 660,
    "height": 450,
    "origin": "individual-reviewed",
    "generator": "openai-imagegen",
    "generatorOutput": "exec-c5708225-c502-4e38-8f6a-19685ed7fc7a.png",
    "sourceSha256": "e1807a608e43fa11615b2f687b6cb76927d54dd68bb9a77034fe1f2e79dd3e04",
    "gitBlobSha1": "cbf07d9aeeb91d50cf84e000606024d8650cc2c6"
  },
  "003:cuff": {
    "title": "Сопоставление ткани",
    "status": "approved",
    "kind": "photograph",
    "brief": "Два фрагмента ткани, сопоставленные по краям разрыва; нейтральный крупный план без тела.",
    "fact": "Край обрывка из руки Коула совпадает с разрывом манжеты Восса.",
    "path": "assets/detective-evidence/003/cuff.webp",
    "sha256": "70a48f280096bee5159fc11bfac107824039796c10608701ac6b732ffc1b85de",
    "width": 660,
    "height": 450,
    "origin": "individual-reviewed",
    "generator": "openai-imagegen",
    "generatorOutput": "exec-5baa6bd4-402a-4dee-b01e-d3d0c07b0ccc.png",
    "sourceSha256": "520e4e908ed281cd5317d1a512234022c193168ab261bdd49f11a29d2be0a022",
    "gitBlobSha1": "f5c936d6b5ee6ff821d7e6ccb87175ec81dfcc10"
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
  img.width=row.width;img.height=row.height;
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
