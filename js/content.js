/*
 * Learning content: three sample shop-floor procedures for an automotive parts plant.
 *
 * These SOPs are illustrative and based on common industry practice. Replace them with
 * Lumax-approved SOPs before using them with operators.
 *
 * Structure of each procedure
 *   slides[]      3 slides. Narration is assembled per learner level:
 *                 first-time  -> beginner + core + dos/donts (full "say") + closing
 *                 occasional  -> core + dos/donts (full "say") + closing
 *                 regular     -> core + dos/donts (short "hi") + expert tips + closing
 *   questions[]   5 questions, 3 options each, answered by voice ("एक / दो / तीन" or keywords).
 *                 why  = spoken Hindi explanation of what was missing
 *                 gap  = English description of the gap, used in the stakeholder report
 */
window.PROCEDURES = [
  {
    id: 'imm-startup',
    code: 'SOP-MLD-04 (sample)',
    scene: 'moulding',
    icon: 'machine',
    minutes: 9,
    area: 'मोल्डिंग शॉप',
    areaEn: 'Moulding shop',
    title: 'इंजेक्शन मोल्डिंग मशीन — सुरक्षित स्टार्ट-अप',
    titleEn: 'Injection Moulding Machine — Safe Start-up & First-off Approval',
    short: 'इंजेक्शन मोल्डिंग मशीन चालू करने',
    intro: 'आज हम सीखेंगे कि इंजेक्शन मोल्डिंग मशीन को सुरक्षित तरीके से कैसे चालू करें, और पहला पार्ट कैसे जाँचें। इसमें तीन छोटे हिस्से हैं।',
    slides: [
      {
        zone: 'safety',
        title: 'तैयारी और सुरक्षा जाँच',
        titleEn: 'Preparation & safety check',
        beginner: [
          'अगर आप यह पहली बार कर रहे हैं, तो घबराइए नहीं। हम हर बात धीरे-धीरे समझेंगे।',
          'यह मशीन बहुत गर्म होती है, और बहुत ज़ोर से बंद होती है। इसलिए सुरक्षा सबसे पहले।'
        ],
        core: ['मशीन चालू करने से पहले, अपनी और मशीन की सुरक्षा जाँचना ज़रूरी है।'],
        dos: [
          { icon: 'goggles', hi: 'सेफ़्टी चश्मा, दस्ताने और सेफ़्टी जूते पहनें', en: 'Wear safety glasses, heat-resistant gloves and safety shoes',
            say: 'सबसे पहले, सेफ़्टी चश्मा, गर्मी से बचाने वाले दस्ताने, और सेफ़्टी जूते पहनिए।' },
          { icon: 'estop', hi: 'इमरजेंसी स्टॉप बटन दबाकर जाँचें', en: 'Test the emergency stop button',
            say: 'फिर इमरजेंसी स्टॉप बटन को दबाकर देखिए, कि मशीन रुकती है या नहीं।' },
          { icon: 'guard', hi: 'गार्ड डोर खोलकर देखें — मशीन रुकनी चाहिए', en: 'Check the guard-door interlock stops the machine',
            say: 'गार्ड डोर खोलिए। दरवाज़ा खुलते ही मशीन को रुक जाना चाहिए। अगर नहीं रुकती, तो मशीन मत चलाइए।' }
        ],
        donts: [
          { icon: 'ring', hi: 'ढीले कपड़े, चेन या अँगूठी न पहनें', en: 'No loose clothing, chains or rings',
            say: 'ढीले कपड़े, चेन या अँगूठी पहनकर मशीन के पास मत जाइए। ये मशीन में फँस सकते हैं।' },
          { icon: 'bypass', hi: 'गार्ड या सेंसर को कभी बायपास न करें', en: 'Never bypass a guard or sensor',
            say: 'गार्ड या सेंसर को कभी भी बायपास मत कीजिए, चाहे काम कितना भी जल्दी करना हो।' },
          { icon: 'drop', hi: 'फ़र्श पर तेल या पानी न छोड़ें', en: 'Do not leave oil or water on the floor',
            say: 'फ़र्श पर तेल या पानी हो, तो पहले उसे साफ़ कीजिए। फिसलने से बड़ी चोट लग सकती है।' }
        ],
        expert: [
          'आप यह काम पहले कर चुके हैं, इसलिए एक बात ख़ास याद रखिए।',
          'ज़्यादातर चोटें तब लगती हैं, जब हम जल्दी में इमरजेंसी स्टॉप की जाँच छोड़ देते हैं। हर शिफ़्ट में यह जाँच ज़रूर कीजिए।'
        ]
      },
      {
        zone: 'barrel',
        title: 'मशीन गर्म करना और पर्जिंग',
        titleEn: 'Heating the barrel & purging',
        beginner: [
          'अब मशीन के उस हिस्से की बात करते हैं, जहाँ प्लास्टिक पिघलता है। इसे बैरल कहते हैं।',
          'ऊपर जो कीप जैसा डिब्बा है, उसे हॉपर कहते हैं। इसमें प्लास्टिक के दाने डाले जाते हैं।'
        ],
        core: ['प्रोसेस शीट में हर पार्ट के लिए सही तापमान लिखा होता है। मशीन को उसी तापमान तक पहुँचने देना है।'],
        dos: [
          { icon: 'sheet', hi: 'प्रोसेस शीट से तापमान और सेटिंग मिलाएँ', en: 'Match temperature and settings with the process sheet',
            say: 'हीटर चालू करने के बाद, स्क्रीन पर तापमान को प्रोसेस शीट से मिलाइए।' },
          { icon: 'clock', hi: 'सेट तापमान आने तक इंतज़ार करें', en: 'Wait until the set temperature is reached',
            say: 'जब तक बैरल सेट तापमान तक न पहुँचे, तब तक इंतज़ार कीजिए। ठंडे बैरल पर इंजेक्शन करने से स्क्रू टूट सकता है।' },
          { icon: 'tray', hi: 'गार्ड बंद रखकर, पर्ज ट्रे में ही पर्ज करें', en: 'Purge only into the purge tray, with the guard closed',
            say: 'पुराना प्लास्टिक निकालने के लिए पर्ज कीजिए — पर्ज ट्रे में, और गार्ड बंद रखकर।' }
        ],
        donts: [
          { icon: 'hand', hi: 'नोज़ल या पिघले प्लास्टिक को हाथ न लगाएँ', en: 'Never touch the nozzle or molten plastic',
            say: 'नोज़ल और पिघला प्लास्टिक, दो सौ डिग्री से भी ज़्यादा गर्म होता है। इसे कभी हाथ मत लगाइए।' },
          { icon: 'dial', hi: 'बिना मंज़ूरी के सेटिंग न बदलें', en: 'Do not change parameters without approval',
            say: 'सुपरवाइज़र की मंज़ूरी के बिना, मशीन की कोई सेटिंग मत बदलिए।' },
          { icon: 'person', hi: 'पर्जिंग के समय नोज़ल के सामने न खड़े हों', en: 'Do not stand in front of the nozzle while purging',
            say: 'पर्जिंग के समय नोज़ल के ठीक सामने मत खड़े होइए। गर्म प्लास्टिक उछल सकता है।' }
        ],
        expert: [
          'एक आम ग़लती: मटीरियल को ड्रायर में पूरा समय नहीं सुखाया जाता। इससे पार्ट पर चाँदी जैसी धारियाँ आती हैं। ड्रायर का समय ज़रूर देखिए।'
        ]
      },
      {
        zone: 'part',
        title: 'पहला पार्ट जाँच और मंज़ूरी',
        titleEn: 'First-off part inspection & approval',
        beginner: ['मशीन से निकलने वाला पहला पार्ट बहुत ज़रूरी होता है। इसी से पता चलता है कि सेटिंग सही है या नहीं।'],
        core: ['पहले कुछ पार्ट सेमी-ऑटो मोड में बनाइए, और उन्हें ध्यान से जाँचिए।'],
        dos: [
          { icon: 'compare', hi: 'पहले पार्ट को मास्टर सैंपल से मिलाएँ', en: 'Compare the first part with the master sample',
            say: 'पहले पार्ट को मास्टर सैंपल के साथ रखकर मिलाइए। देखिए कि पार्ट अधूरा तो नहीं, किनारे पर फ़ालतू प्लास्टिक तो नहीं, या कोई धब्बा तो नहीं।' },
          { icon: 'stamp', hi: 'क्वालिटी इंस्पेक्टर से मंज़ूरी लें', en: 'Get first-off approval from Quality',
            say: 'फिर क्वालिटी इंस्पेक्टर से पहले पार्ट की मंज़ूरी लीजिए।' },
          { icon: 'sheet', hi: 'चेक शीट में रिकॉर्ड भरें', en: 'Record it in the check sheet',
            say: 'मंज़ूरी मिलने के बाद, चेक शीट में समय और नतीजा लिखिए।' }
        ],
        donts: [
          { icon: 'mix', hi: 'पहले पार्ट को अच्छे पार्ट के डिब्बे में न मिलाएँ', en: 'Do not mix first-off parts with good parts',
            say: 'पहले पार्ट को अच्छे पार्ट के डिब्बे में मत मिलाइए।' },
          { icon: 'play', hi: 'मंज़ूरी से पहले प्रोडक्शन शुरू न करें', en: 'Do not start production before approval',
            say: 'मंज़ूरी मिलने से पहले, फ़ुल प्रोडक्शन शुरू मत कीजिए।' },
          { icon: 'hide', hi: 'ख़राबी को छुपाएँ नहीं — तुरंत बताएँ', en: 'Never hide a defect — report it at once',
            say: 'अगर कोई ख़राबी दिखे, तो उसे छुपाइए नहीं। तुरंत सुपरवाइज़र को बताइए। बताना ग़लती नहीं, समझदारी है।' }
        ],
        expert: [
          'अनुभवी लोग भी यहाँ एक ग़लती करते हैं: मोल्ड बदलने के बाद, पुराने मास्टर सैंपल से मिलाना। हमेशा उसी पार्ट नंबर का मास्टर सैंपल लीजिए।'
        ]
      }
    ],
    questions: [
      {
        slide: 0, critical: true,
        q: 'मशीन चालू करने से पहले, सबसे ज़रूरी जाँच कौन-सी है?',
        en: 'Which check is most important before starting the machine?',
        options: [
          { hi: 'पिछली शिफ़्ट ने कितने पार्ट बनाए', en: "Previous shift's output count", words: ['पिछली', 'गिनती', 'कितने'] },
          { hi: 'इमरजेंसी स्टॉप और गार्ड डोर काम कर रहे हैं', en: 'Emergency stop and guard door work', words: ['इमरजेंसी', 'गार्ड', 'स्टॉप', 'डोर'] },
          { hi: 'प्लास्टिक के दानों का रंग', en: 'Colour of the plastic granules', words: ['रंग', 'दाने', 'दानों'] }
        ],
        answer: 1,
        why: 'मशीन चालू करने से पहले, इमरजेंसी स्टॉप और गार्ड डोर की जाँच सबसे ज़रूरी है। यही आपको चोट से बचाते हैं।',
        gap: 'Did not prioritise the emergency-stop and guard-door interlock check before start-up.'
      },
      {
        slide: 1, critical: false,
        q: 'बैरल अभी सेट तापमान तक नहीं पहुँचा है, और प्रोडक्शन की जल्दी है। आप क्या करेंगे?',
        en: 'The barrel is below set temperature and production is in a hurry. What do you do?',
        options: [
          { hi: 'इंजेक्शन शुरू कर देना', en: 'Start injecting anyway', words: ['इंजेक्शन', 'शुरू'] },
          { hi: 'तापमान की सेटिंग बढ़ा देना', en: 'Raise the temperature setting', words: ['बढ़ा', 'सेटिंग'] },
          { hi: 'सेट तापमान आने तक इंतज़ार करना', en: 'Wait until the set temperature is reached', words: ['इंतज़ार', 'इंतजार', 'रुक'] }
        ],
        answer: 2,
        why: 'ठंडे बैरल पर इंजेक्शन से स्क्रू ख़राब हो सकता है, और बिना मंज़ूरी सेटिंग बदलना मना है। सही तरीका है — सेट तापमान आने तक इंतज़ार करना।',
        gap: 'Would not wait for the barrel to reach set temperature (risk of screw damage or unapproved parameter change).'
      },
      {
        slide: 1, critical: true,
        q: 'पर्जिंग करते समय सही तरीका क्या है?',
        en: 'What is the correct way to purge?',
        options: [
          { hi: 'गार्ड बंद रखकर, पर्ज ट्रे में पर्ज करना', en: 'Guard closed, purge into the purge tray', words: ['गार्ड', 'ट्रे', 'बंद'] },
          { hi: 'नोज़ल के सामने खड़े होकर देखना', en: 'Stand in front of the nozzle to watch', words: ['सामने', 'खड़े'] },
          { hi: 'पिघला प्लास्टिक हाथ से हटाना', en: 'Remove molten plastic by hand', words: ['हाथ', 'हटा'] }
        ],
        answer: 0,
        why: 'पिघला प्लास्टिक बहुत गर्म होता है, और उछल सकता है। गार्ड बंद रखिए, पर्ज ट्रे में पर्ज कीजिए, और नोज़ल के सामने मत खड़े होइए।',
        gap: 'Unsafe purging practice: guard closed and purge tray not identified as the safe method (burn risk).'
      },
      {
        slide: 2, critical: false,
        q: 'पहले पार्ट के किनारे पर फ़ालतू प्लास्टिक, यानी फ़्लैश, दिख रहा है। आप क्या करेंगे?',
        en: 'The first-off part shows flash (excess plastic on the edge). What do you do?',
        options: [
          { hi: 'फ़्लैश काटकर अच्छे पार्ट में रख देना', en: 'Trim the flash and put it with good parts', words: ['काट', 'अच्छे'] },
          { hi: 'रुककर सुपरवाइज़र या क्वालिटी को बताना', en: 'Stop and inform the supervisor or Quality', words: ['सुपरवाइज़र', 'सुपरवाइजर', 'बता', 'क्वालिटी'] },
          { hi: 'अगले पार्ट का इंतज़ार करना, शायद ठीक हो जाए', en: 'Wait for the next part, it may fix itself', words: ['शायद', 'अगले'] }
        ],
        answer: 1,
        why: 'फ़्लैश का मतलब है कि सेटिंग या मोल्ड में कोई दिक्कत है। उसे छुपाना या इंतज़ार करना ठीक नहीं। रुककर सुपरवाइज़र या क्वालिटी को बताइए।',
        gap: 'Did not escalate a first-off defect (flash) to the supervisor/Quality.'
      },
      {
        slide: 2, critical: true,
        q: 'फ़ुल प्रोडक्शन कब शुरू कर सकते हैं?',
        en: 'When can full production start?',
        options: [
          { hi: 'जैसे ही मशीन गर्म हो जाए', en: 'As soon as the machine is hot', words: ['गर्म'] },
          { hi: 'पहले दस पार्ट बन जाने के बाद', en: 'After the first ten parts', words: ['दस', '10'] },
          { hi: 'पहला पार्ट मास्टर सैंपल से मिलाकर, क्वालिटी की मंज़ूरी के बाद', en: 'After the first-off matches the master sample and Quality approves', words: ['मास्टर', 'मंज़ूरी', 'मंजूरी', 'क्वालिटी', 'सैंपल'] }
        ],
        answer: 2,
        why: 'फ़ुल प्रोडक्शन तभी शुरू होता है, जब पहला पार्ट मास्टर सैंपल से मिल जाए, और क्वालिटी इंस्पेक्टर मंज़ूरी दे दे।',
        gap: 'Unclear that full production needs first-off approval against the master sample.'
      }
    ]
  },

  {
    id: 'headlamp-leak',
    code: 'SOP-ASM-11 (sample)',
    scene: 'leak',
    icon: 'lamp',
    minutes: 8,
    area: 'लैम्प असेंबली लाइन',
    areaEn: 'Lamp assembly line',
    title: 'हेडलैम्प असेंबली — लीक टेस्ट',
    titleEn: 'Headlamp Assembly — Leak Test',
    short: 'हेडलैम्प लीक टेस्ट',
    intro: 'आज हम हेडलैम्प का लीक टेस्ट सीखेंगे। लीक टेस्ट से पता चलता है कि लैम्प के अंदर पानी या धूल तो नहीं जाएगी। अगर लैम्प में पानी गया, तो गाड़ी की लाइट ख़राब हो सकती है।',
    slides: [
      {
        zone: 'prep',
        title: 'शिफ़्ट शुरू होने पर तैयारी',
        titleEn: 'Start-of-shift preparation',
        beginner: [
          'लीक टेस्टर एक मशीन है, जो लैम्प में हवा भरकर देखती है कि कहीं हवा निकल तो नहीं रही।',
          'अगर हवा निकलती है, तो पानी भी अंदर जा सकता है।'
        ],
        core: ['टेस्ट शुरू करने से पहले, यह पक्का करना है कि टेस्टर ख़ुद सही काम कर रहा है।'],
        dos: [
          { icon: 'sticker', hi: 'कैलिब्रेशन स्टिकर की तारीख़ देखें', en: 'Check the calibration sticker is valid',
            say: 'टेस्टर पर लगे कैलिब्रेशन स्टिकर की तारीख़ देखिए। तारीख़ निकल गई हो, तो टेस्टर इस्तेमाल मत कीजिए।' },
          { icon: 'compare', hi: 'OK और NG मास्टर से टेस्टर जाँचें', en: 'Verify the tester with OK and NG master samples',
            say: 'हर शिफ़्ट की शुरुआत में, ओके मास्टर और एन-जी मास्टर, दोनों को टेस्ट कीजिए। ओके मास्टर पास होना चाहिए, और एन-जी मास्टर फ़ेल।' },
          { icon: 'broom', hi: 'फ़िक्सचर और सील साफ़ रखें', en: 'Keep the fixture and seals clean',
            say: 'फ़िक्सचर और रबर सील को साफ़ कपड़े से साफ़ कीजिए। धूल या कटी सील से टेस्ट ग़लत आ सकता है।' }
        ],
        donts: [
          { icon: 'warning', hi: 'मास्टर जाँच फ़ेल हो, तो टेस्ट न करें', en: 'Do not test if the master check fails',
            say: 'अगर मास्टर जाँच में गड़बड़ी हो, तो एक भी लैम्प टेस्ट मत कीजिए। सुपरवाइज़र को बुलाइए।' },
          { icon: 'seal', hi: 'कटी या घिसी सील से टेस्ट न करें', en: 'Do not test with a cut or worn seal',
            say: 'कटी या घिसी हुई सील के साथ टेस्ट मत कीजिए। सील बदलवाइए।' },
          { icon: 'dial', hi: 'टेस्टर की सेटिंग ख़ुद न बदलें', en: 'Do not change tester settings yourself',
            say: 'टेस्टर का दबाव या समय, ख़ुद से कभी मत बदलिए।' }
        ],
        expert: [
          'अनुभवी ऑपरेटर अक्सर एन-जी मास्टर की जाँच छोड़ देते हैं, क्योंकि ओके मास्टर पास हो गया। लेकिन असली जाँच एन-जी मास्टर से ही होती है — टेस्टर को ख़राब लैम्प पकड़ना चाहिए।'
        ]
      },
      {
        zone: 'test',
        title: 'लैम्प का टेस्ट करना',
        titleEn: 'Running the test',
        beginner: ['अब असली टेस्ट। ध्यान रखिए, लैम्प का लेंस आसानी से खरोंच जाता है। इसे हमेशा किनारों से पकड़िए।'],
        core: ['लैम्प को सही तरीके से फ़िक्सचर में रखना, सबसे ज़रूरी है।'],
        dos: [
          { icon: 'fixture', hi: 'लैम्प को फ़िक्सचर में पूरा बैठाएँ', en: 'Seat the lamp fully in the fixture',
            say: 'लैम्प को फ़िक्सचर में ऐसे रखिए, कि वह पूरा बैठ जाए, और कहीं से उठा न हो।' },
          { icon: 'twohand', hi: 'दोनों हाथों से दोनों बटन दबाएँ', en: 'Press both start buttons with both hands',
            say: 'टेस्ट शुरू करने के लिए, दोनों हाथों से दोनों हरे बटन एक साथ दबाइए। इससे आपके हाथ क्लैम्प से दूर रहते हैं।' },
          { icon: 'clock', hi: 'पूरा साइकिल ख़त्म होने दें', en: 'Let the full test cycle finish',
            say: 'टेस्ट का पूरा समय ख़त्म होने दीजिए। स्क्रीन पर नतीजा आने तक रुकिए।' }
        ],
        donts: [
          { icon: 'hand', hi: 'क्लैम्प चलते समय हाथ अंदर न डालें', en: 'Never put hands inside while the clamp moves',
            say: 'क्लैम्प चलते समय, हाथ फ़िक्सचर के अंदर कभी मत डालिए।' },
          { icon: 'play', hi: 'साइकिल बीच में रोककर लैम्प न निकालें', en: 'Do not stop the cycle and remove the lamp early',
            say: 'साइकिल बीच में रोककर, लैम्प जल्दी मत निकालिए। अधूरे टेस्ट का कोई मतलब नहीं।' },
          { icon: 'lens', hi: 'लेंस को बीच से न पकड़ें', en: 'Do not hold the lens by its face',
            say: 'लेंस को बीच से मत पकड़िए। उँगलियों के निशान और खरोंच से लैम्प रिजेक्ट हो सकता है।' }
        ],
        expert: [
          'एक आम ग़लती: एक बटन को टेप से दबाकर रखना, ताकि एक हाथ से काम हो जाए। यह बहुत ख़तरनाक है, और नियम के ख़िलाफ़ है।'
        ]
      },
      {
        zone: 'result',
        title: 'नतीजा: OK या NG',
        titleEn: 'Result handling: OK or NG',
        beginner: ['स्क्रीन पर हरा ओके, मतलब लैम्प पास। लाल एन-जी, मतलब लैम्प फ़ेल।'],
        core: ['नतीजे के हिसाब से लैम्प को सही जगह रखना, टेस्ट जितना ही ज़रूरी है।'],
        dos: [
          { icon: 'binOk', hi: 'OK लैम्प पर लेबल लगाकर हरे डिब्बे में रखें', en: 'Label OK lamps and place them in the green bin',
            say: 'ओके लैम्प पर ओके लेबल लगाइए, और उसे हरे डिब्बे में रखिए।' },
          { icon: 'tag', hi: 'NG लैम्प पर लाल टैग लगाकर लाल डिब्बे में रखें', en: 'Red-tag NG lamps and place them in the red bin',
            say: 'एन-जी लैम्प पर लाल टैग लगाइए, और उसे लाल डिब्बे में रखिए।' },
          { icon: 'megaphone', hi: 'लगातार तीन NG आएँ, तो लाइन रोककर बताएँ', en: 'Three NGs in a row: stop and inform the supervisor',
            say: 'अगर लगातार तीन लैम्प एन-जी आएँ, तो लाइन रोकिए, और सुपरवाइज़र को बताइए।' }
        ],
        donts: [
          { icon: 'retest', hi: 'NG लैम्प को बार-बार टेस्ट करके पास न करें', en: 'Do not re-test an NG lamp until it passes',
            say: 'एन-जी लैम्प को बार-बार टेस्ट करके पास मत कराइए। एक एन-जी, मतलब एन-जी।' },
          { icon: 'mix', hi: 'OK और NG लैम्प एक जगह न रखें', en: 'Do not keep OK and NG lamps together',
            say: 'ओके और एन-जी लैम्प को कभी एक जगह मत रखिए।' },
          { icon: 'sheet', hi: 'चेक शीट भरना न भूलें', en: 'Do not skip the check-sheet entry',
            say: 'हर एन-जी को चेक शीट में लिखना मत भूलिए।' }
        ],
        expert: [
          'ध्यान दीजिए: अगर बार-बार एन-जी आ रहे हैं, तो दिक्कत असेंबली में भी हो सकती है, जैसे गोंद कम लगना। इसकी जानकारी सुपरवाइज़र को देने से पूरी लाइन सुधरती है।'
        ]
      }
    ],
    questions: [
      {
        slide: 0, critical: true,
        q: 'शिफ़्ट शुरू होने पर, एन-जी मास्टर टेस्ट में पास हो गया। अब क्या करना चाहिए?',
        en: 'At shift start the NG master PASSED the test. What should be done?',
        options: [
          { hi: 'सब ठीक है, टेस्ट शुरू कर देना', en: 'All fine — start testing', words: ['ठीक', 'शुरू'] },
          { hi: 'टेस्ट रोककर सुपरवाइज़र को बताना', en: 'Stop testing and inform the supervisor', words: ['रोक', 'सुपरवाइज़र', 'सुपरवाइजर', 'बता'] },
          { hi: 'एन-जी मास्टर को ओके डिब्बे में रख देना', en: 'Put the NG master in the OK bin', words: ['डिब्बे', 'रख'] }
        ],
        answer: 1,
        why: 'एन-जी मास्टर को हमेशा फ़ेल होना चाहिए। अगर वह पास हो गया, तो टेस्टर ख़राब लैम्प नहीं पकड़ पा रहा। टेस्ट रोकिए, और सुपरवाइज़र को बताइए।',
        gap: 'Did not recognise that an NG master passing means the tester cannot detect leaks.'
      },
      {
        slide: 1, critical: true,
        q: 'टेस्ट शुरू करने का सही तरीका क्या है?',
        en: 'What is the correct way to start the test?',
        options: [
          { hi: 'एक हाथ से लैम्प पकड़कर, दूसरे से बटन दबाना', en: 'Hold the lamp with one hand, press a button with the other', words: ['पकड़', 'दूसरे'] },
          { hi: 'दोनों हाथों से दोनों बटन एक साथ दबाना', en: 'Press both buttons with both hands together', words: ['दोनों', 'साथ'] },
          { hi: 'एक बटन को टेप से दबाकर रखना', en: 'Tape one button down', words: ['टेप'] }
        ],
        answer: 1,
        why: 'दोनों बटन दोनों हाथों से दबाने से, आपके हाथ क्लैम्प से दूर रहते हैं। बटन को टेप करना बहुत ख़तरनाक है।',
        gap: 'Two-hand start control not understood (hand-in-clamp risk).'
      },
      {
        slide: 1, critical: false,
        q: 'टेस्ट चल रहा है, और अगला लैम्प इंतज़ार कर रहा है। क्या करना चाहिए?',
        en: 'A test is running and the next lamp is waiting. What should you do?',
        options: [
          { hi: 'साइकिल बीच में रोककर लैम्प निकाल लेना', en: 'Stop the cycle midway and remove the lamp', words: ['बीच', 'निकाल'] },
          { hi: 'पूरा साइकिल ख़त्म होने और नतीजा आने तक रुकना', en: 'Wait for the full cycle and the result', words: ['पूरा', 'ख़त्म', 'खत्म', 'नतीजा', 'रुक'] },
          { hi: 'नतीजा देखे बिना लैम्प हरे डिब्बे में रखना', en: 'Put the lamp in the green bin without the result', words: ['बिना', 'हरे'] }
        ],
        answer: 1,
        why: 'टेस्ट अधूरा रहे, तो नतीजे पर भरोसा नहीं होता। पूरा साइकिल ख़त्म होने दीजिए, और स्क्रीन पर नतीजा देखकर ही लैम्प हटाइए।',
        gap: 'Would cut the test cycle short or skip reading the result.'
      },
      {
        slide: 2, critical: true,
        q: 'एक लैम्प एन-जी आया। आपका साथी कहता है, एक बार और टेस्ट कर लो, शायद पास हो जाए। सही क्या है?',
        en: 'A lamp failed (NG). A colleague says "re-test it, it may pass". What is right?',
        options: [
          { hi: 'पास होने तक दोबारा टेस्ट करना', en: 'Re-test until it passes', words: ['दोबारा', 'पास होने'] },
          { hi: 'ग्राहक को पता नहीं चलेगा, ओके डिब्बे में रखना', en: 'Put it in the OK bin — the customer will not notice', words: ['ग्राहक', 'पता'] },
          { hi: 'लाल टैग लगाकर लाल डिब्बे में रखना', en: 'Red-tag it and place it in the red bin', words: ['लाल', 'टैग'] }
        ],
        answer: 2,
        why: 'एन-जी लैम्प को बार-बार टेस्ट करके पास कराना ग़लत है। उस पर लाल टैग लगाइए, और लाल डिब्बे में रखिए।',
        gap: 'Would re-test or pass an NG lamp instead of segregating it (escape risk to customer).'
      },
      {
        slide: 2, critical: false,
        q: 'लगातार तीन लैम्प एन-जी आए। अब क्या करना चाहिए?',
        en: 'Three lamps in a row are NG. What now?',
        options: [
          { hi: 'टेस्ट चालू रखना, गिनती पूरी करनी है', en: 'Keep testing — the count must be met', words: ['चालू', 'गिनती'] },
          { hi: 'लाइन रोककर सुपरवाइज़र को बताना', en: 'Stop the line and inform the supervisor', words: ['रोक', 'सुपरवाइज़र', 'सुपरवाइजर', 'बता'] },
          { hi: 'टेस्टर की सेटिंग कम कर देना', en: 'Lower the tester settings', words: ['सेटिंग', 'कम'] }
        ],
        answer: 1,
        why: 'लगातार एन-जी का मतलब है कि कहीं बड़ी दिक्कत है — असेंबली में या टेस्टर में। लाइन रोकिए, और सुपरवाइज़र को बताइए।',
        gap: 'Did not apply the "3 NG in a row → stop and escalate" rule.'
      }
    ]
  },

  {
    id: 'loto',
    code: 'SOP-SAF-02 (sample)',
    scene: 'loto',
    icon: 'lock',
    minutes: 9,
    area: 'सभी मशीनें',
    areaEn: 'All machines',
    title: 'लॉकआउट-टैगआउट (LOTO) — सफ़ाई या जाम हटाने से पहले',
    titleEn: 'Lockout-Tagout (LOTO) before cleaning or clearing a jam',
    short: 'लोटो',
    intro: 'आज हम लॉकआउट टैगआउट सीखेंगे, जिसे लोटो भी कहते हैं। जब भी आप मशीन के अंदर हाथ डालते हैं — सफ़ाई, जाम हटाने, या पुर्ज़ा बदलने के लिए — तब मशीन की हर ताक़त बंद, और ताले में होनी चाहिए।',
    slides: [
      {
        zone: 'when',
        title: 'लोटो कब और क्यों',
        titleEn: 'When and why LOTO is needed',
        beginner: ['मशीन का बंद दिखना काफ़ी नहीं है। कोई और ग़लती से उसे चालू कर सकता है, या उसमें बचा हुआ हवा का दबाव, पुर्ज़े को चला सकता है।'],
        core: ['लोटो का मतलब है: मशीन की बिजली और हवा बंद करना, उस पर अपना ताला और टैग लगाना, और फिर जाँचना कि मशीन सच में बंद है।'],
        dos: [
          { icon: 'gear', hi: 'जाम हटाने, सफ़ाई या पुर्ज़ा बदलने से पहले LOTO करें', en: 'Apply LOTO before clearing jams, cleaning or tool change',
            say: 'जाम हटाने, सफ़ाई करने, या पुर्ज़ा बदलने से पहले, हर बार लोटो कीजिए।' },
          { icon: 'megaphone', hi: 'आस-पास के लोगों और सुपरवाइज़र को बताएँ', en: 'Inform people around and the supervisor',
            say: 'आस-पास के लोगों और सुपरवाइज़र को बताइए, कि आप मशीन पर लोटो कर रहे हैं।' },
          { icon: 'bolt', hi: 'मशीन की सारी ऊर्जा पहचानें — बिजली, हवा, गर्मी', en: 'Identify all energy sources: electrical, air, heat',
            say: 'मशीन की सारी ऊर्जा पहचानिए — बिजली, हवा का दबाव, और गर्मी।' }
        ],
        donts: [
          { icon: 'stopbtn', hi: 'सिर्फ़ स्टॉप बटन के भरोसे हाथ अंदर न डालें', en: 'Do not rely on the stop button alone',
            say: 'सिर्फ़ स्टॉप बटन दबाकर, मशीन के अंदर हाथ मत डालिए।' },
          { icon: 'clock', hi: '"बस एक सेकंड का काम है" — सोचकर LOTO न छोड़ें', en: 'Never skip LOTO for a "quick" job',
            say: 'बस एक सेकंड का काम है — ऐसा सोचकर लोटो कभी मत छोड़िए।' },
          { icon: 'people', hi: 'किसी और के भरोसे काम शुरू न करें', en: 'Do not rely on someone else to keep the machine off',
            say: 'कोई और मशीन बंद रखेगा — ऐसे भरोसे पर काम शुरू मत कीजिए।' }
        ],
        expert: ['सबसे ज़्यादा हादसे, बस एक सेकंड वाले कामों में होते हैं — जैसे फँसा हुआ पार्ट निकालना। अनुभव के साथ यह जल्दबाज़ी बढ़ जाती है, इसलिए ख़ास ध्यान रखिए।']
      },
      {
        zone: 'isolate',
        title: 'बिजली-हवा बंद, ताला और टैग',
        titleEn: 'Isolate energy, apply lock & tag',
        beginner: ['हर ऑपरेटर के पास अपना एक ताला, अपनी एक चाबी, और अपने नाम का टैग होता है।'],
        core: ['अब मशीन की ऊर्जा बंद करके, ताला लगाना है।'],
        dos: [
          { icon: 'power', hi: 'मशीन बंद करें, फिर मेन आइसोलेटर OFF करें', en: 'Stop the machine, then switch the main isolator OFF',
            say: 'पहले मशीन को सामान्य तरीके से बंद कीजिए। फिर मेन आइसोलेटर स्विच को ऑफ़ कीजिए।' },
          { icon: 'gauge', hi: 'हवा का वाल्व बंद करके दबाव निकालें', en: 'Close the air valve and release the pressure',
            say: 'हवा का वाल्व बंद कीजिए, और बचा हुआ दबाव निकालिए।' },
          { icon: 'lock', hi: 'अपना ताला और नाम वाला टैग लगाएँ, चाबी अपने पास रखें', en: 'Apply your own lock and name tag; keep the key',
            say: 'आइसोलेटर और वाल्व पर अपना ताला लगाइए, अपने नाम वाला टैग लगाइए, और चाबी अपनी जेब में रखिए।' }
        ],
        donts: [
          { icon: 'key', hi: 'चाबी किसी और को न दें, मशीन पर न छोड़ें', en: 'Never hand over the key or leave it on the machine',
            say: 'चाबी किसी और को मत दीजिए, और मशीन पर मत छोड़िए।' },
          { icon: 'tag', hi: 'बिना नाम का या किसी और का टैग न लगाएँ', en: "No blank tags or someone else's tag",
            say: 'बिना नाम का, या किसी और का टैग मत लगाइए।' },
          { icon: 'people', hi: 'एक ताले से कई लोग काम न करें', en: 'One lock does not cover several people',
            say: 'एक ताले के भरोसे कई लोग काम मत कीजिए। हर व्यक्ति का अपना ताला होना चाहिए।' }
        ],
        expert: ['अगर कई लोग एक साथ काम कर रहे हैं, तो हर व्यक्ति अपना-अपना ताला लगाए। इसके लिए मल्टी-लॉक हैस्प का इस्तेमाल कीजिए।']
      },
      {
        zone: 'verify',
        title: 'जाँच करें, फिर काम करें',
        titleEn: 'Verify zero energy, work, then restore',
        beginner: ['ताला लगाने के बाद भी, एक आख़िरी जाँच बाक़ी है। यही जाँच आपकी जान बचाती है।'],
        core: ['ताला लगाने के बाद, मशीन को चालू करने की कोशिश करके देखिए। मशीन बिल्कुल नहीं चलनी चाहिए।'],
        dos: [
          { icon: 'play', hi: 'स्टार्ट बटन दबाकर जाँचें — मशीन नहीं चलनी चाहिए', en: 'Try the start button — the machine must not move',
            say: 'स्टार्ट बटन दबाकर जाँचिए। मशीन बिल्कुल नहीं चलनी चाहिए।' },
          { icon: 'gauge', hi: 'हवा का गेज शून्य दिखाए, यह देखें', en: 'Confirm the air gauge reads zero',
            say: 'हवा के गेज पर देखिए, कि दबाव शून्य है।' },
          { icon: 'wrench', hi: 'काम के बाद औज़ार हटाएँ, गार्ड लगाएँ, फिर अपना ताला खोलें', en: 'After work: remove tools, refit guards, then remove your own lock',
            say: 'काम ख़त्म होने पर, औज़ार हटाइए, गार्ड वापस लगाइए, सबको बताइए, और फिर अपना ताला ख़ुद खोलिए।' }
        ],
        donts: [
          { icon: 'warning', hi: 'जाँच किए बिना अंदर हाथ न डालें', en: 'Do not reach in before verifying zero energy',
            say: 'जाँच किए बिना, मशीन के अंदर हाथ मत डालिए।' },
          { icon: 'lock', hi: 'किसी और का ताला कभी न खोलें', en: "Never remove someone else's lock",
            say: 'किसी और का ताला कभी मत खोलिए, और कभी मत तोड़िए।' },
          { icon: 'power', hi: 'जाँच के बाद कंट्रोल को ON पर न छोड़ें', en: 'Do not leave controls ON after the try-out',
            say: 'जाँच के बाद, स्टार्ट कंट्रोल को ऑन पर मत छोड़िए। उसे वापस ऑफ़ कीजिए।' }
        ],
        expert: ['एक ज़रूरी बात: जाँच के लिए स्टार्ट बटन दबाने के बाद, कंट्रोल को वापस ऑफ़ ज़रूर कीजिए। वरना ताला खुलते ही मशीन अचानक चल सकती है।']
      }
    ],
    questions: [
      {
        slide: 0, critical: true,
        q: 'कन्वेयर में एक पार्ट फँस गया है। निकालने में बस कुछ सेकंड लगेंगे। आप क्या करेंगे?',
        en: 'A part is jammed in the conveyor; removing it takes a few seconds. What do you do?',
        options: [
          { hi: 'मशीन चलते-चलते जल्दी से निकाल लेना', en: 'Pull it out quickly while the machine runs', words: ['चलते', 'जल्दी'] },
          { hi: 'सिर्फ़ स्टॉप बटन दबाकर निकाल लेना', en: 'Press only the stop button and pull it out', words: ['स्टॉप', 'सिर्फ'] },
          { hi: 'पूरा लोटो करके ही पार्ट निकालना', en: 'Apply full LOTO first, then remove the part', words: ['लोटो', 'ताला', 'पूरा', 'लॉक'] }
        ],
        answer: 2,
        why: 'काम छोटा हो या बड़ा, मशीन के अंदर हाथ डालने से पहले पूरा लोटो ज़रूरी है। सिर्फ़ स्टॉप बटन काफ़ी नहीं — कोई भी उसे फिर से चालू कर सकता है।',
        gap: 'Would clear a jam without full LOTO (relies on stop button or speed).'
      },
      {
        slide: 1, critical: true,
        q: 'ताला लगाने के बाद, चाबी कहाँ रहनी चाहिए?',
        en: 'After applying the lock, where should the key be?',
        options: [
          { hi: 'मशीन के पास टेबल पर', en: 'On the table next to the machine', words: ['टेबल'] },
          { hi: 'मेरी अपनी जेब में, मेरे पास', en: 'In my own pocket, with me', words: ['जेब', 'अपनी', 'मेरे पास'] },
          { hi: 'सुपरवाइज़र के कमरे में', en: "In the supervisor's office", words: ['सुपरवाइज़र', 'सुपरवाइजर', 'कमरे'] }
        ],
        answer: 1,
        why: 'चाबी हमेशा उसी व्यक्ति के पास रहती है, जिसने ताला लगाया है। तभी कोई और मशीन चालू नहीं कर सकता।',
        gap: 'Key control not understood — the key must stay with the person who applied the lock.'
      },
      {
        slide: 1, critical: false,
        q: 'मशीन में बिजली के अलावा, हवा का दबाव भी है। क्या करना है?',
        en: 'The machine has compressed air as well as electricity. What must be done?',
        options: [
          { hi: 'सिर्फ़ बिजली बंद करना काफ़ी है', en: 'Switching off electricity is enough', words: ['बिजली', 'काफी'] },
          { hi: 'हवा का वाल्व बंद करके, दबाव भी निकालना', en: 'Close the air valve and release the pressure too', words: ['वाल्व', 'दबाव', 'हवा का'] },
          { hi: 'हवा की पाइप काट देना', en: 'Cut the air pipe', words: ['पाइप', 'काट'] }
        ],
        answer: 1,
        why: 'हवा का बचा हुआ दबाव भी, पुर्ज़े को अचानक चला सकता है। हवा का वाल्व बंद कीजिए, और दबाव निकालिए।',
        gap: 'Missed stored pneumatic energy — only electrical isolation considered.'
      },
      {
        slide: 2, critical: true,
        q: 'ताला और टैग लग गया। अंदर हाथ डालने से पहले, आख़िरी कदम क्या है?',
        en: 'Lock and tag are on. What is the last step before reaching in?',
        options: [
          { hi: 'स्टार्ट बटन दबाकर जाँचना कि मशीन नहीं चलती', en: 'Try the start button to verify the machine does not move', words: ['स्टार्ट', 'जाँच', 'जांच', 'चलती'] },
          { hi: 'सीधे काम शुरू कर देना', en: 'Start the work straight away', words: ['सीधे'] },
          { hi: 'टैग की फ़ोटो खींच लेना', en: 'Take a photo of the tag', words: ['फोटो', 'खींच'] }
        ],
        answer: 0,
        why: 'ताला लगाने के बाद भी, जाँचना ज़रूरी है कि मशीन सच में बंद है। स्टार्ट बटन दबाकर देखिए — मशीन नहीं चलनी चाहिए।',
        gap: 'Did not verify zero energy (try-out) before reaching in.'
      },
      {
        slide: 2, critical: false,
        q: 'आपका काम ख़त्म हो गया, पर आपके साथी का ताला अभी भी लगा है, और वह घर चला गया। क्या करेंगे?',
        en: "Your work is done but a colleague's lock is still on and they have gone home. What do you do?",
        options: [
          { hi: 'उसका ताला तोड़कर खोल देना', en: 'Break the lock open', words: ['तोड़', 'तोड'] },
          { hi: 'ताला वैसे ही छोड़कर सुपरवाइज़र को बताना', en: 'Leave the lock and inform the supervisor', words: ['सुपरवाइज़र', 'सुपरवाइजर', 'बता', 'छोड़'] },
          { hi: 'ताला लगे-लगे मशीन चला देना', en: 'Run the machine with the lock on', words: ['चला देना', 'लगे'] }
        ],
        answer: 1,
        why: 'किसी और का ताला कभी ख़ुद नहीं खोलना चाहिए। सुपरवाइज़र तय प्रक्रिया से ही उसे हटाते हैं।',
        gap: "Unsure how to handle another person's lock — must escalate to the supervisor."
      }
    ]
  }
];
