import { COMPANY } from '@/lib/company'

const legalContent = {
  'zh-TW': {
    terms: {
      pageTitle: '服務條款',
      updateDate: '最後更新：2026 年 12 月',
      sections: [
        {
          heading: '1. 服務協議',
          blocks: [
            { type: 'p', text: `歡迎使用 Dogtor 逗課 App！本服務由[${COMPANY.nameZh}](${COMPANY.website})（[${COMPANY.nameEn}](${COMPANY.website})，以下簡稱「本公司」或「我們」）營運與提供。使用本服務即表示你同意遵守以下條款和條件。請仔細閱讀這些條款。如果你不同意這些條款，請勿使用本服務。` },
          ],
        },
        {
          heading: '2. 服務使用',
          blocks: [
            { type: 'p', text: 'Dogtor 逗課 App 提供教育學習平台服務。你同意：' },
            {
              type: 'ul',
              items: [
                '以負責任且合法的方式使用本服務',
                '不從事任何可能損害其他用戶或平台的活動',
                '不嘗試未經授權存取系統或其他用戶的帳戶',
                '不上傳或分享不當、非法或侵權的內容',
                '遵守所有適用的法律和法規',
              ],
            },
          ],
        },
        {
          heading: '3. 帳戶責任',
          blocks: [
            { type: 'p', text: '當你建立 Dogtor 逗課 帳戶時，你有責任：' },
            {
              type: 'ul',
              items: [
                '保護你的帳戶憑證並保持其機密性',
                '對使用你帳戶進行的所有活動負責',
                '立即通知我們任何未經授權的使用或安全漏洞',
                '提供準確且最新的資訊',
              ],
            },
          ],
        },
        {
          heading: '4. 內容與智慧財產權',
          blocks: [
            { type: 'p', text: 'Dogtor 逗課 App 上的所有內容，包括但不限於文字、圖形、標誌、圖片、音訊、影片和軟體，均為 Dogtor 逗課 或其內容供應商的財產，受版權和其他智慧財產權法律保護。' },
            { type: 'p', text: '你被授予有限、非專屬、不可轉讓的許可，僅用於個人、非商業目的使用本服務。' },
          ],
        },
        {
          heading: '5. 用戶生成內容',
          blocks: [
            { type: 'p', text: '對於你透過本服務提交或分享的任何內容，你授予 Dogtor 逗課 全球性、非專屬、免版稅的許可，以使用、複製、修改、改編、發布和展示該內容，用於提供和改進本服務。' },
            { type: 'p', text: '你保證你擁有或擁有必要的權利來授予此許可，並且你的內容不侵犯任何第三方權利。' },
          ],
        },
        {
          heading: '6. 終止',
          blocks: [
            { type: 'p', text: '我們保留隨時暫停或終止你的帳戶和存取權限的權利，如果我們認為你違反了這些條款或從事可能損害本服務或其他用戶的行為。' },
            { type: 'p', text: '你可以隨時透過聯絡我們的支援團隊來終止你的帳戶。' },
          ],
        },
        {
          heading: '7. 免責聲明',
          blocks: [
            { type: 'p', text: 'Dogtor 逗課 App 依「現狀」和「可用」基礎提供。我們不保證服務將不間斷、安全或無錯誤。我們不對服務內容的準確性、完整性或可靠性作任何保證。' },
            { type: 'p', text: '在法律允許的最大範圍內，Dogtor 逗課 不承擔任何明示或暗示的保證，包括但不限於適銷性、特定用途適用性和非侵權的保證。' },
          ],
        },
        {
          heading: '8. 責任限制',
          blocks: [
            { type: 'p', text: '在法律允許的最大範圍內，Dogtor 逗課 及其董事、員工、合作夥伴或代理人不對任何間接、附帶、特殊、後果性或懲罰性損害，或任何利潤、收入、資料或使用損失負責。' },
          ],
        },
        {
          heading: '9. 條款變更',
          blocks: [
            { type: 'p', text: '我們保留隨時修改這些條款的權利。我們會在本頁面上發布更新的條款，並註明「最後更新」日期。繼續使用本服務即表示你接受修訂後的條款。' },
          ],
        },
        {
          heading: '10. 適用法律',
          blocks: [
            { type: 'p', text: '這些條款受中華民國（台灣）法律管轄並按其解釋。任何爭議應透過友好協商解決。' },
          ],
        },
        {
          heading: '11. 聯絡我們',
          blocks: [
            { type: 'p', text: '如果你對這些服務條款有任何問題或疑慮，請透過以下方式聯絡我們：' },
            { type: 'contact' },
          ],
        },
        {
          heading: '12. 付費訂閱與自動續訂',
          blocks: [
            {
              type: 'sub',
              heading: '（一）訂閱方案與價格',
              blocks: [
                { type: 'p', text: '本服務提供「Dogtor 逗課高級會員方案」，訂閱費用與週期如下：' },
                {
                  type: 'ul',
                  items: [
                    '**月繳方案：**NT$300 / 月',
                    '**年繳方案：**NT$3,000 / 年',
                  ],
                },
                { type: 'p', text: '以上各方案均提供 **3 天免費試用期**。免費試用期結束後，系統將自動開始收費。實際價格以 App 內付費頁面顯示為準。' },
              ],
            },
            {
              type: 'sub',
              heading: '（二）自動續訂與扣款',
              blocks: [
                { type: 'p', text: '本訂閱服務採**自動續訂制**。一旦確認購買（或免費試用期結束），費用將從你的 Apple ID（iTunes）帳戶扣除。除非你在當前訂閱期結束前至少 24 小時關閉自動續訂，否則系統將在當前週期結束前的 24 小時內自動扣款續期。' },
              ],
            },
            {
              type: 'sub',
              heading: '（三）取消訂閱',
              blocks: [
                { type: 'p', text: '購買後，你可以隨時前往 iPhone 的「設定」→「點擊你的 Apple ID」→「訂閱項目」中管理或取消你的訂閱方案。在訂閱期中途取消，服務仍可使用至該期結束，届時將不會再自動續訂或扣款。' },
                { type: 'p', text: '免費試用期內取消訂閱將不會被收取任何費用。' },
              ],
            },
            {
              type: 'sub',
              heading: '（四）家長方案（Parent Pro）',
              blocks: [
                { type: 'p', text: '家長方案在本網站訂閱，與上述 App 內訂閱的方案分開計價：' },
                {
                  type: 'ul',
                  items: [
                    '**月繳方案：**NT$450 / 月（2026 年 12 月 31 日前訂閱，優惠價 NT$300 / 月）',
                    '**年繳方案：**NT$4,500 / 年（2026 年 12 月 31 日前訂閱，優惠價 NT$3,000 / 年）',
                  ],
                },
                { type: 'p', text: '首次訂閱提供 **3 天免費試用期**，試用結束後自動扣款，之後每期自動續訂。付款由 Paddle 代為處理，你可以隨時在本網站的「管理訂閱」頁面取消。實際價格以結帳頁面顯示為準。' },
              ],
            },
          ],
        },
      ],
    },

    privacy: {
      pageTitle: '隱私權政策',
      updateDate: '最後更新：2026 年 10 月',
      sections: [
        {
          heading: '一、隱私權保護政策的適用範圍',
          blocks: [
            { type: 'p', text: '本隱私權保護政策適用於 Dogtor 逗課（以下簡稱「本服務」或「我們」）所提供的所有服務，包括但不限於：' },
            {
              type: 'ul',
              items: [
                'Dogtor 逗課行動應用程式（App）',
                'Dogtor 逗課官方網站及相關網頁服務',
                '透過本服務提供的所有功能與服務',
              ],
            },
            { type: 'p', text: '當您使用本服務時，即表示您已閱讀、了解並同意接受本隱私權保護政策的內容。若您不同意本政策的內容，請立即停止使用本服務。' },
          ],
        },
        {
          heading: '二、個人資料的蒐集、處理及利用方式',
          blocks: [
            {
              type: 'sub',
              heading: '（一）個人資料的蒐集',
              blocks: [
                { type: 'p', text: '為了提供您最佳的服務體驗，我們可能會蒐集以下類型的個人資料：' },
                {
                  type: 'ul',
                  items: [
                    '**帳戶資訊：**姓名、電子郵件地址、密碼、使用者名稱',
                    '**個人基本資料：**年齡、教育程度、學習偏好、學習目標',
                    '**學習相關資料：**學習進度、完成的課程、測驗結果、學習時間記錄',
                    '**裝置資訊：**裝置類型、作業系統版本、唯一裝置識別碼、IP 位址',
                    '**使用行為資料：**瀏覽記錄、點擊行為、功能使用情況、錯誤日誌',
                    '**通訊內容：**您透過客服系統、回饋表單或電子郵件發送的訊息',
                    '**其他資料：**您主動提供或上傳的內容、檔案、圖片等',
                  ],
                },
              ],
            },
            {
              type: 'sub',
              heading: '（二）個人資料的處理',
              blocks: [
                { type: 'p', text: '我們會以合法、公平且透明的方式處理您的個人資料，並僅在以下目的範圍內使用：' },
                {
                  type: 'ul',
                  items: [
                    '提供、維護和改進本服務的功能與品質',
                    '個人化您的學習體驗，包括內容推薦和學習路徑規劃',
                    '處理您的註冊、登入、交易和相關服務請求',
                    '發送服務通知、更新資訊、安全警報和管理訊息',
                    '回應您的詢問、提供客戶支援和技術協助',
                    '進行數據分析，以了解使用趨勢並改善服務品質',
                    '偵測、預防和解決技術問題、安全威脅或詐騙行為',
                    '遵守相關法律法規、法院命令或政府機關的要求',
                    '進行學術研究、教育研究或統計分析，並發表研究成果（詳見下方第（三）項說明）',
                  ],
                },
              ],
            },
            {
              type: 'sub',
              heading: '（三）學術研究與成果發表',
              blocks: [
                { type: 'p', text: 'Dogtor 逗課 致力於推動教育與學習科學的研究。為此，Dogtor 逗課 開發團隊可能將您的個人資料（特別是學習相關資料與使用行為資料）用於學術研究、教育研究及統計分析，並將研究成果以學術論文、研討會報告或研究報告等形式對外發表。' },
                { type: 'p', text: '為保護您的隱私，我們承諾遵守以下原則：' },
                {
                  type: 'ul',
                  items: [
                    '用於研究與發表的資料，均會事先進行去識別化或匿名化處理，確保無法直接或間接識別特定個人',
                    '對外發表的內容僅呈現彙總性、統計性的分析結果，不會揭露任何可識別個人身分的資訊',
                    '若研究確有必要使用可識別個人身分的資料，我們將另行取得您的明確同意；若使用者為未成年人，則會取得其法定代理人（家長或監護人）的同意',
                  ],
                },
              ],
            },
            {
              type: 'sub',
              heading: '（四）個人資料的利用',
              blocks: [
                { type: 'p', text: '我們會依據蒐集目的合理利用您的個人資料，並採取適當的安全措施保護您的資料。除非獲得您的明確同意或法律另有規定，我們不會將您的個人資料用於蒐集目的以外的用途。' },
              ],
            },
            {
              type: 'sub',
              heading: '（五）個人資料刪除請求',
              blocks: [
                { type: 'p', text: '您有權隨時請求刪除您的個人資料。若您希望刪除您的個人資料，請透過以下方式與我們聯絡：' },
                { type: 'contact' },
                { type: 'p', text: '我們會在收到您的請求後，於合理期間內（通常為 30 個工作天內）處理您的刪除請求。但請注意，若法律要求我們保留某些資料（例如交易記錄、法律爭議相關資料等），我們將依法保留該等資料。' },
              ],
            },
          ],
        },
        {
          heading: '三、資料之保護與刪除',
          blocks: [
            {
              type: 'sub',
              heading: '（一）資料安全保護措施',
              blocks: [
                { type: 'p', text: '我們非常重視您的個人資料安全，已採取以下技術上及組織上的必要措施，以防止個人資料被竊取、竄改、毀損、滅失或洩漏：' },
                {
                  type: 'ul',
                  items: [
                    '**資料加密：**對傳輸中及靜態儲存的敏感資料進行加密處理（使用 SSL/TLS 加密傳輸協定）',
                    '**存取控制：**嚴格限制對個人資料的存取權限，僅授權必要的工作人員存取，並建立存取日誌記錄',
                    '**系統安全：**使用安全的伺服器、防火牆、入侵偵測系統等安全設備，並定期進行安全更新與修補',
                    '**定期稽核：**定期進行安全評估、漏洞掃描和滲透測試，確保系統安全性',
                    '**備份機制：**建立完善的資料備份與災難復原機制，確保資料的完整性與可用性',
                    '**員工訓練：**定期對員工進行資料保護與資訊安全教育訓練',
                    '**第三方審查：**對合作的第三方服務提供商進行安全審查，確保其符合資料保護標準',
                  ],
                },
              ],
            },
            {
              type: 'sub',
              heading: '（二）資料保留與刪除',
              blocks: [
                { type: 'p', text: '我們僅在實現本政策所述目的所需的期間內保留您的個人資料，或依據法律規定必須保留的期間內保存。當保留期間屆滿或您請求刪除時，我們會以安全的方式刪除或匿名化您的個人資料。' },
                { type: 'p', text: '若您刪除帳戶，我們會在合理的時間內（通常為 30 個工作天內）刪除或匿名化您的個人資料，但以下情況除外：' },
                {
                  type: 'ul',
                  items: [
                    '法律要求我們必須保留的資料（例如交易記錄、稅務資料等）',
                    '正在進行中的法律程序或爭議解決所需',
                    '為保護本服務或其他使用者的合法權益所必要',
                  ],
                },
              ],
            },
            {
              type: 'sub',
              heading: '（三）安全責任聲明',
              blocks: [
                { type: 'p', text: '儘管我們已採取上述安全措施，但網際網路環境並非絕對安全，我們無法保證資料傳輸或儲存的絕對安全。請您妥善保管您的帳號密碼，並避免在不安全的網路環境下使用本服務。' },
              ],
            },
          ],
        },
        {
          heading: '四、網站對外的相關連結',
          blocks: [
            { type: 'p', text: '本服務的網站或應用程式可能包含其他第三方網站或服務的連結。這些外部連結網站有其各自的隱私權保護政策，其內容、隱私權做法或資料處理方式均與本服務無關。' },
            { type: 'p', text: '**重要提醒：**當您點擊這些外部連結並離開本服務時，本隱私權保護政策將不再適用於該等外部網站。我們不對這些第三方網站的隱私權做法、內容或資料處理負任何責任。' },
            { type: 'p', text: '我們強烈建議您在造訪任何外部網站時，應仔細閱讀該網站的隱私權保護政策，以了解其如何蒐集、使用和保護您的個人資料。' },
          ],
        },
        {
          heading: '五、與第三人共用個人資料之政策',
          blocks: [
            { type: 'p', text: '我們不會出售、出租或以其他方式交易您的個人資料。但在以下情況下，我們可能會與第三人共用您的個人資料：' },
            {
              type: 'sub',
              heading: '（一）服務提供商',
              blocks: [
                { type: 'p', text: '為了提供本服務，我們可能會與協助我們營運服務的第三方服務提供商分享必要的個人資料，包括：' },
                {
                  type: 'ul',
                  items: [
                    '雲端儲存與主機服務提供商',
                    '資料分析與統計服務提供商',
                    '客戶支援與客服系統服務提供商',
                    '電子郵件與訊息發送服務提供商',
                    '支付處理服務提供商',
                    '其他協助我們提供服務的技術服務提供商',
                  ],
                },
                { type: 'p', text: '我們會要求上述第三方服務提供商遵守嚴格的資料保護標準，並僅允許其為提供服務之目的使用您的個人資料，不得用於其他用途。廣告服務提供商的資料處理方式，請見下方（一之二）。' },
              ],
            },
            {
              type: 'sub',
              heading: '（一之一）AI 服務提供商',
              blocks: [
                { type: 'p', text: '**Dogtor 使用第三方 AI 服務來提供智能學習輔助功能。**當您使用 AI 相關功能時，部分資料將傳送至 AI 服務供應商。' },
                { type: 'p', text: '**使用的 AI 服務供應商：**' },
                {
                  type: 'ul',
                  items: [
                    '**OpenAI API**（ChatGPT）— 用於對話式學習輔助、內容生成與智能問答',
                    '**Google Gemini API** — 用於智能問題解析、學習建議與多元分析',
                  ],
                },
                { type: 'p', text: '**傳送的資料內容：**' },
                {
                  type: 'ul',
                  items: [
                    '**使用者對話訊息：**您與 Dogtor AI 助理之間的聊天訊息內容',
                    '**上傳的圖片：**您透過聊天功能上傳的圖片（如題目照片、學習筆記等）',
                    '**題目內容與作答記錄：**您選擇的題目內容、作答結果、錯題記錄（用於錯題分析功能）',
                    '**學習偏好資訊：**年級、學習動機、習慣學習時段等（用於個人化推薦功能）',
                  ],
                },
                { type: 'p', text: '**不傳送的資料：**' },
                {
                  type: 'ul',
                  items: [
                    '我們**不會**傳送任何財務資訊、敏感個人資料（如密碼等）給 AI 服務供應商',
                  ],
                },
                { type: 'p', text: '**資料使用目的：**' },
                {
                  type: 'ul',
                  items: [
                    '傳送至 AI 服務的資料僅用於生成當次回應，提供您個人化的學習輔助與內容',
                    '用於智能問題解析、學習建議與錯題分析',
                    '用於個人化學習內容推薦與學習路徑規劃',
                  ],
                },
                { type: 'p', text: '**資料處理方式：**' },
                {
                  type: 'ul',
                  items: [
                    '根據我們的 API 使用條款，傳送至 AI 服務的資料**不會被 AI 供應商用於訓練其模型**',
                    '所有資料傳輸均透過 HTTPS 加密，確保傳輸過程的安全性',
                    '我們不會主動向第三方出售或分享您的個人識別資訊',
                  ],
                },
                { type: 'p', text: '**資料保護承諾：**' },
                { type: 'p', text: 'OpenAI 與 Google Gemini 等 AI 服務供應商均承諾提供**與我們同等或更高標準的資料保護措施**，包括資料加密、存取控制與隱私保護機制。這些 AI 服務供應商各自遵循其隱私政策，並符合業界標準的資料保護規範。詳見各供應商官方隱私政策：' },
                {
                  type: 'ul',
                  items: [
                    'OpenAI 隱私政策：[https://openai.com/privacy](https://openai.com/privacy)',
                    'Google 隱私政策：[https://policies.google.com/privacy](https://policies.google.com/privacy)',
                  ],
                },
              ],
            },
            {
              type: 'sub',
              heading: '（一之二）廣告服務提供商',
              blocks: [
                { type: 'p', text: '**本段說明僅適用於免費版用戶。付費方案用戶不會看到任何廣告。**' },
                { type: 'p', text: '本服務的 App 透過 Google AdMob 及 Unity Ads 向免費版用戶顯示廣告。這些廣告服務商可能蒐集廣告 ID 等裝置識別碼、IP 位址、廣告互動及診斷資料，用於投放與衡量廣告、分析及防制詐騙，並依其各自的隱私權政策處理。您可在裝置設定中重設或刪除廣告 ID。' },
                {
                  type: 'ul',
                  items: [
                    'Google 隱私權政策：[https://policies.google.com/privacy](https://policies.google.com/privacy)',
                    'Unity 隱私權政策：[https://unity.com/legal/privacy-policy](https://unity.com/legal/privacy-policy)',
                  ],
                },
              ],
            },
            {
              type: 'sub',
              heading: '（二）法律要求',
              blocks: [
                { type: 'p', text: '在以下情況下，我們可能會依法向相關機關或第三人提供您的個人資料：' },
                {
                  type: 'ul',
                  items: [
                    '應法院、檢察機關或其他政府機關的合法要求',
                    '為遵守相關法律法規、法院判決或行政命令',
                    '為保護本服務、使用者或公眾的權利、財產或安全',
                    '為調查、預防或處理可能的違法行為、詐騙或安全威脅',
                  ],
                },
              ],
            },
            {
              type: 'sub',
              heading: '（三）業務轉讓',
              blocks: [
                { type: 'p', text: '若發生合併、收購、資產出售或其他業務轉讓情況，您的個人資料可能會被轉移給新的業務實體。我們會確保該等轉移符合本隱私權保護政策的要求，並在轉移前通知您。' },
              ],
            },
            {
              type: 'sub',
              heading: '（四）經您同意',
              blocks: [
                { type: 'p', text: '在獲得您明確同意的情況下，我們可能會與第三人分享您的個人資料。' },
              ],
            },
          ],
        },
        {
          heading: '六、Cookie 之使用',
          blocks: [
            { type: 'p', text: '為了提供您更好的服務體驗，本服務的網站可能會使用 Cookie 技術來儲存或追蹤使用者的資料。' },
            {
              type: 'sub',
              heading: '（一）什麼是 Cookie',
              blocks: [
                { type: 'p', text: 'Cookie 是網站伺服器存放在您裝置（電腦、手機、平板等）上的小型文字檔案，用於記錄您的瀏覽偏好、登入狀態或其他資訊。' },
              ],
            },
            {
              type: 'sub',
              heading: '（二）我們使用的 Cookie 類型',
              blocks: [
                {
                  type: 'ul',
                  items: [
                    '**必要 Cookie：**這些 Cookie 是網站正常運作所必需的，用於維持您的登入狀態、記住您的偏好設定等。若停用這些 Cookie，可能會影響網站的功能。',
                    '**功能 Cookie：**用於記住您的個人偏好和設定（例如語言選擇、字體大小等），以提供更個人化的體驗。',
                    '**分析 Cookie：**用於收集和分析網站使用情況，幫助我們了解使用者如何與網站互動，以改善服務品質和使用者體驗。這些資料通常會進行匿名化處理。',
                    '**行銷 Cookie：**用於追蹤您的瀏覽行為，以提供更相關的廣告內容（若適用）。',
                  ],
                },
              ],
            },
            {
              type: 'sub',
              heading: '（三）Cookie 的管理',
              blocks: [
                { type: 'p', text: '您可以透過瀏覽器的設定來控制或刪除 Cookie。大多數瀏覽器都允許您：' },
                {
                  type: 'ul',
                  items: [
                    '查看已儲存的 Cookie',
                    '刪除特定的 Cookie 或所有 Cookie',
                    '設定瀏覽器在收到 Cookie 時通知您',
                    '完全停用 Cookie',
                  ],
                },
                { type: 'p', text: '請注意，若您停用 Cookie，可能會影響本服務某些功能的正常運作，例如無法維持登入狀態、無法記住您的偏好設定等。' },
              ],
            },
            {
              type: 'sub',
              heading: '（四）其他追蹤技術',
              blocks: [
                { type: 'p', text: '除了 Cookie 之外，我們也可能使用其他類似的追蹤技術，例如網站信標（Web Beacons）、像素標籤（Pixel Tags）等，用於收集使用資訊和改善服務。' },
              ],
            },
          ],
        },
        {
          heading: '七、隱私權保護政策之修正',
          blocks: [
            { type: 'p', text: '我們保留隨時修正本隱私權保護政策的權利，以反映服務變更、法律要求或最佳實務的更新。' },
            {
              type: 'sub',
              heading: '（一）修正通知',
              blocks: [
                { type: 'p', text: '當我們對本政策進行修正時，我們會：' },
                {
                  type: 'ul',
                  items: [
                    '在本頁面上發布更新後的政策內容',
                    '更新頁面頂部的「最後更新」日期',
                    '對於重大變更，我們可能會透過電子郵件、應用程式內通知或其他顯著方式通知您',
                  ],
                },
              ],
            },
            {
              type: 'sub',
              heading: '（二）您的權利',
              blocks: [
                { type: 'p', text: '修正後的政策自發布之日起生效。若您繼續使用本服務，即表示您同意接受修正後的政策。若您不同意修正後的內容，請停止使用本服務，並可依本政策第二條第四項的規定請求刪除您的個人資料。' },
              ],
            },
            {
              type: 'sub',
              heading: '（三）建議定期查閱',
              blocks: [
                { type: 'p', text: '我們建議您定期查閱本隱私權保護政策，以了解我們如何保護您的個人資料。您可以在本服務的網站或應用程式中隨時查看最新版本的政策。' },
              ],
            },
          ],
        },
        {
          heading: '八、您的權利',
          blocks: [
            { type: 'p', text: '根據個人資料保護相關法規，您對您的個人資料享有以下權利：' },
            {
              type: 'ul',
              items: [
                '**查詢權：**您有權查詢我們是否持有您的個人資料，以及我們持有的個人資料內容',
                '**閱覽權：**您有權請求閱覽我們持有的關於您的個人資料',
                '**製給複本權：**您有權請求我們提供您的個人資料複本',
                '**補充或更正權：**您有權請求補充或更正不完整或不正確的個人資料',
                '**停止蒐集、處理或利用權：**您有權請求我們停止蒐集、處理或利用您的個人資料',
                '**刪除權：**您有權請求刪除您的個人資料（但法律要求保留者除外）',
              ],
            },
            { type: 'p', text: '若您要行使上述任何權利，請透過以下方式與我們聯絡：' },
            { type: 'contact' },
            { type: 'p', text: '我們會在收到您的請求後，於合理期間內（通常為 30 個工作天內）處理您的請求並回覆您。' },
          ],
        },
        {
          heading: '九、聯絡我們',
          blocks: [
            { type: 'p', text: '如果您對本隱私權保護政策有任何疑問、意見、建議或需要行使您的權利，歡迎透過以下方式與我們聯絡：' },
            { type: 'contact' },
            { type: 'p', text: '我們會盡快回應您的詢問，通常在 30 個工作天內回覆。感謝您對 Dogtor 逗課的支持與信任。' },
          ],
        },
      ],
    },

    refund: {
      pageTitle: '退款政策',
      updateDate: '最後更新：2026 年 9 月',
      sections: [
        {
          heading: '1. 概述',
          blocks: [
            { type: 'p', text: '感謝您訂閱 Dogtor 逗課 的付費服務。本退款政策說明我們對於訂閱付款的退款條件與處理流程。我們的付款由 Paddle.com（以下簡稱「Paddle」）作為授權經銷商（Merchant of Record）代為處理。' },
          ],
        },
        {
          heading: '2. 訂閱方案',
          blocks: [
            { type: 'p', text: 'Dogtor 逗課目前提供以下付費訂閱方案：' },
            {
              type: 'ul',
              items: [
                '**月繳方案：**每月自動續訂',
                '**年繳方案：**每年自動續訂',
              ],
            },
            { type: 'p', text: '所有訂閱均為自動續訂，除非您在當期結束前取消。' },
          ],
        },
        {
          heading: '3. 十四天退款保證',
          blocks: [
            { type: 'p', text: '我們提供 **14 天退款保證**。如果您在首次訂閱後的 14 個日曆天內對服務不滿意，您可以申請全額退款。' },
            { type: 'p', text: '退款條件：' },
            {
              type: 'ul',
              items: [
                '退款申請必須在訂閱啟用後 14 個日曆天內提出',
                '每位用戶僅限申請一次退款',
                '退款將退回至您原始的付款方式',
                '退款後，您的付費功能存取權將立即終止',
              ],
            },
            { type: 'p', text: '超過 14 天退款期限後，我們將不再受理退款申請，但您仍可隨時取消訂閱。' },
          ],
        },
        {
          heading: '4. 如何申請退款',
          blocks: [
            { type: 'p', text: '如需申請退款，請透過以下方式聯絡我們：' },
            { type: 'contact' },
            { type: 'p', text: '申請退款時，請提供以下資訊：' },
            {
              type: 'ul',
              items: [
                '您的帳戶電子郵件地址',
                '訂閱的交易編號或收據',
                '申請退款的原因（選填，但有助於我們改進服務）',
              ],
            },
          ],
        },
        {
          heading: '5. 退款處理',
          blocks: [
            { type: 'p', text: '退款由 Paddle 代為處理。收到您的退款申請後：' },
            {
              type: 'ul',
              items: [
                '我們將在 **3 個工作天內** 審核您的申請',
                '審核通過後，Paddle 將啟動退款流程',
                '退款通常在 **5–10 個工作天內** 退回至您的原始付款方式，具體時間取決於您的金融機構',
              ],
            },
          ],
        },
        {
          heading: '6. 取消訂閱',
          blocks: [
            { type: 'p', text: '您可以隨時取消訂閱。取消後：' },
            {
              type: 'ul',
              items: [
                '您仍可使用付費功能直到當期訂閱結束',
                '下一期將不會自動續訂或扣款',
                '取消訂閱不會產生額外費用',
                '取消後不會針對已使用的訂閱期間進行退款',
              ],
            },
            { type: 'p', text: '如需取消訂閱，您可以透過 Paddle 提供的訂閱管理頁面操作，或聯絡我們的客服協助處理。' },
          ],
        },
        {
          heading: '7. 不適用退款的情況',
          blocks: [
            { type: 'p', text: '以下情況不適用退款：' },
            {
              type: 'ul',
              items: [
                '超過 14 天退款保證期限的訂閱',
                '續訂的訂閱（退款保證僅適用於首次訂閱）',
                '因違反服務條款而被終止的帳戶',
                '已使用超過訂閱期間一半的服務',
              ],
            },
          ],
        },
        {
          heading: '8. 政策變更',
          blocks: [
            { type: 'p', text: '我們保留隨時修改本退款政策的權利。修改後的政策將於本頁面發布時生效，並更新「最後更新」日期。我們建議您定期查閱本政策。' },
          ],
        },
        {
          heading: '9. 聯絡我們',
          blocks: [
            { type: 'p', text: '如果您對本退款政策有任何疑問，或需要申請退款，請透過以下方式與我們聯絡：' },
            { type: 'contact' },
            { type: 'p', text: '我們會盡快回應您的詢問。感謝您對 Dogtor 逗課的支持！' },
          ],
        },
      ],
    },
  },

  en: {
    terms: {
      pageTitle: 'Terms of Service',
      updateDate: 'Last updated: December 2026',
      sections: [
        {
          heading: '1. Service Agreement',
          blocks: [
            { type: 'p', text: `Welcome to Dogtor! This service is operated and provided by [${COMPANY.nameEn}](${COMPANY.website}) (hereinafter referred to as "the Company" or "we"). By using our service, you agree to comply with the following terms and conditions. Please read these terms carefully. If you do not agree to these terms, please do not use the service.` },
          ],
        },
        {
          heading: '2. Use of Service',
          blocks: [
            { type: 'p', text: 'Dogtor provides an educational learning platform. You agree to:' },
            {
              type: 'ul',
              items: [
                'Use the service in a responsible and lawful manner',
                'Not engage in any activity that may harm other users or the platform',
                'Not attempt unauthorized access to the system or other users\' accounts',
                'Not upload or share inappropriate, illegal, or infringing content',
                'Comply with all applicable laws and regulations',
              ],
            },
          ],
        },
        {
          heading: '3. Account Responsibility',
          blocks: [
            { type: 'p', text: 'When you create a Dogtor account, you are responsible for:' },
            {
              type: 'ul',
              items: [
                'Protecting your account credentials and keeping them confidential',
                'All activities conducted through your account',
                'Immediately notifying us of any unauthorized use or security breaches',
                'Providing accurate and up-to-date information',
              ],
            },
          ],
        },
        {
          heading: '4. Content and Intellectual Property',
          blocks: [
            { type: 'p', text: 'All content on the Dogtor App, including but not limited to text, graphics, logos, images, audio, video, and software, is the property of Dogtor or its content providers and is protected by copyright and other intellectual property laws.' },
            { type: 'p', text: 'You are granted a limited, non-exclusive, non-transferable license to use the service for personal, non-commercial purposes only.' },
          ],
        },
        {
          heading: '5. User-Generated Content',
          blocks: [
            { type: 'p', text: 'For any content you submit or share through the service, you grant Dogtor a worldwide, non-exclusive, royalty-free license to use, reproduce, modify, adapt, publish, and display such content for the purpose of providing and improving the service.' },
            { type: 'p', text: 'You warrant that you own or have the necessary rights to grant this license and that your content does not infringe any third-party rights.' },
          ],
        },
        {
          heading: '6. Termination',
          blocks: [
            { type: 'p', text: 'We reserve the right to suspend or terminate your account and access at any time if we believe you have violated these terms or engaged in conduct that may harm the service or other users.' },
            { type: 'p', text: 'You may terminate your account at any time by contacting our support team.' },
          ],
        },
        {
          heading: '7. Disclaimer',
          blocks: [
            { type: 'p', text: 'The Dogtor App is provided on an "as is" and "as available" basis. We do not guarantee that the service will be uninterrupted, secure, or error-free. We make no warranties regarding the accuracy, completeness, or reliability of the service content.' },
            { type: 'p', text: 'To the maximum extent permitted by law, Dogtor disclaims all warranties, express or implied, including but not limited to warranties of merchantability, fitness for a particular purpose, and non-infringement.' },
          ],
        },
        {
          heading: '8. Limitation of Liability',
          blocks: [
            { type: 'p', text: 'To the maximum extent permitted by law, Dogtor and its directors, employees, partners, or agents shall not be liable for any indirect, incidental, special, consequential, or punitive damages, or any loss of profits, revenue, data, or use.' },
          ],
        },
        {
          heading: '9. Changes to Terms',
          blocks: [
            { type: 'p', text: 'We reserve the right to modify these terms at any time. Updated terms will be posted on this page with a revised "last updated" date. Continued use of the service constitutes acceptance of the revised terms.' },
          ],
        },
        {
          heading: '10. Governing Law',
          blocks: [
            { type: 'p', text: 'These terms are governed by and construed in accordance with the laws of the Republic of China (Taiwan). Any disputes shall be resolved through amicable negotiation.' },
          ],
        },
        {
          heading: '11. Contact Us',
          blocks: [
            { type: 'p', text: 'If you have any questions or concerns about these Terms of Service, please contact us at:' },
            { type: 'contact' },
          ],
        },
        {
          heading: '12. Paid Subscriptions and Auto-Renewal',
          blocks: [
            {
              type: 'sub',
              heading: '(1) Subscription Plans and Pricing',
              blocks: [
                { type: 'p', text: 'The Service offers the "Dogtor Premium Membership Plan" with the following subscription options:' },
                {
                  type: 'ul',
                  items: [
                    '**Monthly plan:** NT$300 / month',
                    '**Yearly plan:** NT$3,000 / year',
                  ],
                },
                { type: 'p', text: 'All plans include a **3-day free trial**. After the free trial period ends, you will be automatically charged. Actual pricing is displayed on the in-app purchase page.' },
              ],
            },
            {
              type: 'sub',
              heading: '(2) Auto-Renewal and Billing',
              blocks: [
                { type: 'p', text: 'This subscription service is **auto-renewable**. Once you confirm a purchase (or the free trial period ends), the subscription fee will be charged to your Apple ID (iTunes) account. Unless you turn off auto-renewal at least 24 hours before the end of the current subscription period, your subscription will automatically renew and your account will be charged within 24 hours prior to the end of the current period.' },
              ],
            },
            {
              type: 'sub',
              heading: '(3) Cancellation',
              blocks: [
                { type: 'p', text: 'After purchase, you can manage or cancel your subscription at any time by going to your iPhone\'s "Settings" → tap your Apple ID → "Subscriptions." If you cancel in the middle of a subscription period, the service will remain available until the end of that period, after which it will not auto-renew or charge you again.' },
                { type: 'p', text: 'Canceling during the free trial period will not result in any charges.' },
              ],
            },
            {
              type: 'sub',
              heading: '(4) Parent Plan (Parent Pro)',
              blocks: [
                { type: 'p', text: 'The parent plan is purchased on this website and is priced separately from the in-app plan above:' },
                {
                  type: 'ul',
                  items: [
                    '**Monthly plan:** NT$450 / month (NT$300 / month if you subscribe by December 31, 2026)',
                    '**Yearly plan:** NT$4,500 / year (NT$3,000 / year if you subscribe by December 31, 2026)',
                  ],
                },
                { type: 'p', text: 'First-time subscribers get a **3-day free trial**. You are charged automatically when it ends, and the subscription renews each period. Payments are processed by Paddle, and you can cancel at any time on the "Manage Subscription" page of this website. Actual pricing is displayed at checkout.' },
              ],
            },
          ],
        },
      ],
    },

    privacy: {
      pageTitle: 'Privacy Policy',
      updateDate: 'Last updated: October 2026',
      sections: [
        {
          heading: '1. Scope of This Privacy Policy',
          blocks: [
            { type: 'p', text: 'This Privacy Policy applies to all services provided by Dogtor (hereinafter referred to as "the Service" or "we"), including but not limited to:' },
            {
              type: 'ul',
              items: [
                'The Dogtor mobile application (App)',
                'The Dogtor official website and related web services',
                'All features and services provided through the Service',
              ],
            },
            { type: 'p', text: 'By using the Service, you acknowledge that you have read, understood, and agreed to the terms of this Privacy Policy. If you do not agree with this policy, please stop using the Service immediately.' },
          ],
        },
        {
          heading: '2. Collection, Processing, and Use of Personal Data',
          blocks: [
            {
              type: 'sub',
              heading: '(1) Collection of Personal Data',
              blocks: [
                { type: 'p', text: 'To provide you with the best service experience, we may collect the following types of personal data:' },
                {
                  type: 'ul',
                  items: [
                    '**Account information:** name, email address, password, username',
                    '**Basic personal data:** age, education level, learning preferences, learning goals',
                    '**Learning data:** learning progress, completed courses, quiz results, study time records',
                    '**Device information:** device type, operating system version, unique device identifier, IP address',
                    '**Usage behavior data:** browsing history, click behavior, feature usage, error logs',
                    '**Communication content:** messages sent through customer service, feedback forms, or email',
                    '**Other data:** content, files, or images you voluntarily provide or upload',
                  ],
                },
              ],
            },
            {
              type: 'sub',
              heading: '(2) Processing of Personal Data',
              blocks: [
                { type: 'p', text: 'We process your personal data in a lawful, fair, and transparent manner, and only for the following purposes:' },
                {
                  type: 'ul',
                  items: [
                    'Providing, maintaining, and improving the features and quality of the Service',
                    'Personalizing your learning experience, including content recommendations and learning path planning',
                    'Processing your registration, login, transactions, and related service requests',
                    'Sending service notifications, updates, security alerts, and administrative messages',
                    'Responding to your inquiries and providing customer support and technical assistance',
                    'Conducting data analysis to understand usage trends and improve service quality',
                    'Detecting, preventing, and resolving technical issues, security threats, or fraudulent activities',
                    'Complying with applicable laws, court orders, or government requirements',
                    'Conducting academic research, educational research, or statistical analysis, and publishing the results (see item (3) below)',
                  ],
                },
              ],
            },
            {
              type: 'sub',
              heading: '(3) Academic Research and Publication',
              blocks: [
                { type: 'p', text: 'Dogtor is committed to advancing research in education and learning science. To this end, the Dogtor development team may use your personal data (in particular learning data and usage behavior data) for academic research, educational research, and statistical analysis, and may publish the results in the form of academic papers, conference presentations, or research reports.' },
                { type: 'p', text: 'To protect your privacy, we commit to the following principles:' },
                {
                  type: 'ul',
                  items: [
                    'Data used for research and publication is de-identified or anonymized beforehand, so that no specific individual can be identified directly or indirectly',
                    'Published content presents only aggregated, statistical results and does not disclose any personally identifiable information',
                    'If research genuinely requires the use of personally identifiable data, we will obtain your explicit consent separately; where the user is a minor, we will obtain the consent of their legal guardian (parent or guardian)',
                  ],
                },
              ],
            },
            {
              type: 'sub',
              heading: '(4) Use of Personal Data',
              blocks: [
                { type: 'p', text: 'We use your personal data reasonably in accordance with the purposes of collection and take appropriate security measures to protect your data. Unless we obtain your explicit consent or as otherwise required by law, we will not use your personal data for purposes beyond the scope of collection.' },
              ],
            },
            {
              type: 'sub',
              heading: '(5) Personal Data Deletion Requests',
              blocks: [
                { type: 'p', text: 'You have the right to request deletion of your personal data at any time. To request deletion, please contact us at:' },
                { type: 'contact' },
                { type: 'p', text: 'We will process your deletion request within a reasonable period (typically within 30 business days) after receiving it. Please note that if the law requires us to retain certain data (e.g., transaction records, data related to legal disputes), we will retain such data as required by law.' },
              ],
            },
          ],
        },
        {
          heading: '3. Data Protection and Deletion',
          blocks: [
            {
              type: 'sub',
              heading: '(1) Data Security Measures',
              blocks: [
                { type: 'p', text: 'We take the security of your personal data very seriously and have implemented the following technical and organizational measures to prevent personal data from being stolen, altered, damaged, lost, or leaked:' },
                {
                  type: 'ul',
                  items: [
                    '**Data encryption:** Sensitive data in transit and at rest is encrypted (using SSL/TLS encryption protocols)',
                    '**Access control:** Strict access permissions for personal data, authorized only to necessary personnel, with access logs maintained',
                    '**System security:** Use of secure servers, firewalls, intrusion detection systems, and regular security updates and patches',
                    '**Regular audits:** Regular security assessments, vulnerability scans, and penetration testing to ensure system security',
                    '**Backup mechanisms:** Comprehensive data backup and disaster recovery mechanisms to ensure data integrity and availability',
                    '**Employee training:** Regular data protection and information security training for employees',
                    '**Third-party review:** Security reviews of third-party service providers to ensure compliance with data protection standards',
                  ],
                },
              ],
            },
            {
              type: 'sub',
              heading: '(2) Data Retention and Deletion',
              blocks: [
                { type: 'p', text: 'We retain your personal data only for the period necessary to fulfill the purposes described in this policy, or for the period required by law. When the retention period expires or you request deletion, we will securely delete or anonymize your personal data.' },
                { type: 'p', text: 'If you delete your account, we will delete or anonymize your personal data within a reasonable time (typically within 30 business days), except in the following cases:' },
                {
                  type: 'ul',
                  items: [
                    'Data that the law requires us to retain (e.g., transaction records, tax data)',
                    'Data needed for ongoing legal proceedings or dispute resolution',
                    'Data necessary to protect the legitimate interests of the Service or other users',
                  ],
                },
              ],
            },
            {
              type: 'sub',
              heading: '(3) Security Disclaimer',
              blocks: [
                { type: 'p', text: 'Despite the security measures described above, the internet environment is not absolutely secure, and we cannot guarantee the absolute security of data transmission or storage. Please safeguard your account credentials and avoid using the Service in insecure network environments.' },
              ],
            },
          ],
        },
        {
          heading: '4. External Links',
          blocks: [
            { type: 'p', text: 'The Service\'s website or application may contain links to other third-party websites or services. These external websites have their own privacy policies, and their content, privacy practices, or data processing methods are unrelated to the Service.' },
            { type: 'p', text: '**Important:** When you click on external links and leave the Service, this Privacy Policy no longer applies. We are not responsible for the privacy practices, content, or data processing of these third-party websites.' },
            { type: 'p', text: 'We strongly recommend that you carefully read the privacy policy of any external website you visit to understand how they collect, use, and protect your personal data.' },
          ],
        },
        {
          heading: '5. Sharing Personal Data with Third Parties',
          blocks: [
            { type: 'p', text: 'We do not sell, rent, or otherwise trade your personal data. However, we may share your personal data with third parties in the following circumstances:' },
            {
              type: 'sub',
              heading: '(1) Service Providers',
              blocks: [
                { type: 'p', text: 'To provide the Service, we may share necessary personal data with third-party service providers who assist us in operating the Service, including:' },
                {
                  type: 'ul',
                  items: [
                    'Cloud storage and hosting service providers',
                    'Data analytics and statistics service providers',
                    'Customer support and service system providers',
                    'Email and messaging service providers',
                    'Payment processing service providers',
                    'Other technical service providers that help us deliver the Service',
                  ],
                },
                { type: 'p', text: 'We require the third-party service providers listed above to comply with strict data protection standards and only allow them to use your personal data for the purpose of providing the Service. For how advertising service providers handle data, see section (1-2) below.' },
              ],
            },
            {
              type: 'sub',
              heading: '(1-1) AI Service Providers',
              blocks: [
                { type: 'p', text: '**Dogtor uses third-party AI services to provide intelligent learning assistance features.** When you use AI-related features, some data will be transmitted to AI service providers.' },
                { type: 'p', text: '**AI service providers used:**' },
                {
                  type: 'ul',
                  items: [
                    '**OpenAI API** (ChatGPT) — for conversational learning assistance, content generation, and intelligent Q&A',
                    '**Google Gemini API** — for intelligent question analysis, learning recommendations, and multi-dimensional analysis',
                  ],
                },
                { type: 'p', text: '**Data transmitted:**' },
                {
                  type: 'ul',
                  items: [
                    '**User conversation messages:** chat messages between you and the Dogtor AI assistant',
                    '**Uploaded images:** images uploaded through the chat feature (e.g., question photos, study notes)',
                    '**Question content and answer records:** selected question content, answer results, mistake records (for mistake analysis)',
                    '**Learning preference information:** grade level, learning motivation, preferred study times (for personalized recommendations)',
                  ],
                },
                { type: 'p', text: '**Data not transmitted:**' },
                {
                  type: 'ul',
                  items: [
                    'We **do not** transmit any financial information or sensitive personal data (such as passwords) to AI service providers',
                  ],
                },
                { type: 'p', text: '**Purpose of data use:**' },
                {
                  type: 'ul',
                  items: [
                    'Data sent to AI services is used solely to generate the current response and provide you with personalized learning assistance',
                    'For intelligent question analysis, learning suggestions, and mistake analysis',
                    'For personalized learning content recommendations and learning path planning',
                  ],
                },
                { type: 'p', text: '**Data processing:**' },
                {
                  type: 'ul',
                  items: [
                    'Under our API usage terms, data sent to AI services **will not be used by AI providers to train their models**',
                    'All data transmission is encrypted via HTTPS to ensure security',
                    'We do not proactively sell or share your personally identifiable information with third parties',
                  ],
                },
                { type: 'p', text: '**Data protection commitment:**' },
                { type: 'p', text: 'AI service providers such as OpenAI and Google Gemini have committed to providing data protection measures **equal to or higher than our standards**, including data encryption, access control, and privacy protection mechanisms. These providers follow their respective privacy policies and comply with industry-standard data protection practices. See their official privacy policies:' },
                {
                  type: 'ul',
                  items: [
                    'OpenAI Privacy Policy: [https://openai.com/privacy](https://openai.com/privacy)',
                    'Google Privacy Policy: [https://policies.google.com/privacy](https://policies.google.com/privacy)',
                  ],
                },
              ],
            },
            {
              type: 'sub',
              heading: '(1-2) Advertising Service Providers',
              blocks: [
                { type: 'p', text: '**This section applies to free-tier users only. Users on a paid plan do not see any ads.**' },
                { type: 'p', text: 'The Service\'s app displays ads to free-tier users through Google AdMob and Unity Ads. These advertising providers may collect device identifiers such as advertising IDs, IP addresses, ad interaction data, and diagnostic data to serve and measure ads, perform analytics, and prevent fraud, and they process this data under their own privacy policies. You can reset or delete your advertising ID in your device settings.' },
                {
                  type: 'ul',
                  items: [
                    'Google Privacy Policy: [https://policies.google.com/privacy](https://policies.google.com/privacy)',
                    'Unity Privacy Policy: [https://unity.com/legal/privacy-policy](https://unity.com/legal/privacy-policy)',
                  ],
                },
              ],
            },
            {
              type: 'sub',
              heading: '(2) Legal Requirements',
              blocks: [
                { type: 'p', text: 'We may provide your personal data to relevant authorities or third parties in the following circumstances:' },
                {
                  type: 'ul',
                  items: [
                    'In response to lawful requests from courts, prosecutors, or other government agencies',
                    'To comply with applicable laws, court rulings, or administrative orders',
                    'To protect the rights, property, or safety of the Service, users, or the public',
                    'To investigate, prevent, or address potential illegal activities, fraud, or security threats',
                  ],
                },
              ],
            },
            {
              type: 'sub',
              heading: '(3) Business Transfers',
              blocks: [
                { type: 'p', text: 'In the event of a merger, acquisition, asset sale, or other business transfer, your personal data may be transferred to the new business entity. We will ensure that such transfer complies with the requirements of this Privacy Policy and notify you prior to the transfer.' },
              ],
            },
            {
              type: 'sub',
              heading: '(4) With Your Consent',
              blocks: [
                { type: 'p', text: 'With your explicit consent, we may share your personal data with third parties.' },
              ],
            },
          ],
        },
        {
          heading: '6. Use of Cookies',
          blocks: [
            { type: 'p', text: 'To provide you with a better service experience, our website may use cookie technology to store or track user data.' },
            {
              type: 'sub',
              heading: '(1) What Are Cookies',
              blocks: [
                { type: 'p', text: 'Cookies are small text files stored on your device (computer, phone, tablet, etc.) by a website server, used to record your browsing preferences, login status, or other information.' },
              ],
            },
            {
              type: 'sub',
              heading: '(2) Types of Cookies We Use',
              blocks: [
                {
                  type: 'ul',
                  items: [
                    '**Essential cookies:** Required for the website to function properly, such as maintaining your login status and remembering your preferences. Disabling these may affect website functionality.',
                    '**Functional cookies:** Used to remember your personal preferences and settings (e.g., language selection, font size) for a more personalized experience.',
                    '**Analytics cookies:** Used to collect and analyze website usage to help us understand how users interact with the website, improving service quality and user experience. This data is typically anonymized.',
                    '**Marketing cookies:** Used to track your browsing behavior to provide more relevant advertising content (if applicable).',
                  ],
                },
              ],
            },
            {
              type: 'sub',
              heading: '(3) Managing Cookies',
              blocks: [
                { type: 'p', text: 'You can control or delete cookies through your browser settings. Most browsers allow you to:' },
                {
                  type: 'ul',
                  items: [
                    'View stored cookies',
                    'Delete specific or all cookies',
                    'Set your browser to notify you when cookies are received',
                    'Completely disable cookies',
                  ],
                },
                { type: 'p', text: 'Please note that disabling cookies may affect the normal operation of certain features of the Service, such as maintaining login status or remembering your preferences.' },
              ],
            },
            {
              type: 'sub',
              heading: '(4) Other Tracking Technologies',
              blocks: [
                { type: 'p', text: 'In addition to cookies, we may also use other similar tracking technologies, such as web beacons and pixel tags, to collect usage information and improve the Service.' },
              ],
            },
          ],
        },
        {
          heading: '7. Changes to This Privacy Policy',
          blocks: [
            { type: 'p', text: 'We reserve the right to modify this Privacy Policy at any time to reflect changes to the Service, legal requirements, or updates to best practices.' },
            {
              type: 'sub',
              heading: '(1) Notification of Changes',
              blocks: [
                { type: 'p', text: 'When we make changes to this policy, we will:' },
                {
                  type: 'ul',
                  items: [
                    'Post the updated policy on this page',
                    'Update the "last updated" date at the top of the page',
                    'For significant changes, we may notify you via email, in-app notification, or other prominent means',
                  ],
                },
              ],
            },
            {
              type: 'sub',
              heading: '(2) Your Rights',
              blocks: [
                { type: 'p', text: 'The revised policy takes effect from the date of publication. If you continue to use the Service, you agree to accept the revised policy. If you do not agree with the revised content, please stop using the Service and you may request deletion of your personal data in accordance with Section 2(4) of this policy.' },
              ],
            },
            {
              type: 'sub',
              heading: '(3) Regular Review Recommended',
              blocks: [
                { type: 'p', text: 'We recommend that you review this Privacy Policy periodically to understand how we protect your personal data. You can view the latest version of this policy on our website or app at any time.' },
              ],
            },
          ],
        },
        {
          heading: '8. Your Rights',
          blocks: [
            { type: 'p', text: 'Under personal data protection laws, you have the following rights regarding your personal data:' },
            {
              type: 'ul',
              items: [
                '**Right to inquire:** You have the right to inquire whether we hold your personal data and the content of such data',
                '**Right to access:** You have the right to request access to your personal data held by us',
                '**Right to copies:** You have the right to request copies of your personal data',
                '**Right to supplement or correct:** You have the right to request correction of incomplete or inaccurate personal data',
                '**Right to stop collection, processing, or use:** You have the right to request that we stop collecting, processing, or using your personal data',
                '**Right to deletion:** You have the right to request deletion of your personal data (except where retention is required by law)',
              ],
            },
            { type: 'p', text: 'To exercise any of the above rights, please contact us at:' },
            { type: 'contact' },
            { type: 'p', text: 'We will process your request and respond within a reasonable period (typically within 30 business days) after receiving it.' },
          ],
        },
        {
          heading: '9. Contact Us',
          blocks: [
            { type: 'p', text: 'If you have any questions, comments, suggestions, or need to exercise your rights regarding this Privacy Policy, please contact us at:' },
            { type: 'contact' },
            { type: 'p', text: 'We will respond to your inquiry as soon as possible, typically within 30 business days. Thank you for your support and trust in Dogtor.' },
          ],
        },
      ],
    },

    refund: {
      pageTitle: 'Refund Policy',
      updateDate: 'Last updated: September 2026',
      sections: [
        {
          heading: '1. Overview',
          blocks: [
            { type: 'p', text: 'Thank you for subscribing to Dogtor\'s paid services. This Refund Policy explains our refund conditions and procedures for subscription payments. Our payments are processed by Paddle.com (hereinafter "Paddle") as the Merchant of Record.' },
          ],
        },
        {
          heading: '2. Subscription Plans',
          blocks: [
            { type: 'p', text: 'Dogtor currently offers the following paid subscription plans:' },
            {
              type: 'ul',
              items: [
                '**Monthly plan:** Automatically renews each month',
                '**Yearly plan:** Automatically renews each year',
              ],
            },
            { type: 'p', text: 'All subscriptions renew automatically unless you cancel before the end of the current period.' },
          ],
        },
        {
          heading: '3. 14-Day Refund Guarantee',
          blocks: [
            { type: 'p', text: 'We offer a **14-day refund guarantee**. If you are not satisfied with the service within 14 calendar days of your initial subscription, you may request a full refund.' },
            { type: 'p', text: 'Refund conditions:' },
            {
              type: 'ul',
              items: [
                'The refund request must be submitted within 14 calendar days of subscription activation',
                'Each user is limited to one refund request',
                'The refund will be returned to your original payment method',
                'Upon refund, your access to paid features will be terminated immediately',
              ],
            },
            { type: 'p', text: 'After the 14-day refund period, we will no longer accept refund requests. However, you may still cancel your subscription at any time.' },
          ],
        },
        {
          heading: '4. How to Request a Refund',
          blocks: [
            { type: 'p', text: 'To request a refund, please contact us at:' },
            { type: 'contact' },
            { type: 'p', text: 'When requesting a refund, please provide the following information:' },
            {
              type: 'ul',
              items: [
                'Your account email address',
                'The transaction ID or receipt for your subscription',
                'The reason for your refund request (optional, but helps us improve our service)',
              ],
            },
          ],
        },
        {
          heading: '5. Refund Processing',
          blocks: [
            { type: 'p', text: 'Refunds are processed by Paddle. After receiving your refund request:' },
            {
              type: 'ul',
              items: [
                'We will review your request within **3 business days**',
                'Once approved, Paddle will initiate the refund process',
                'Refunds are typically returned to your original payment method within **5–10 business days**, depending on your financial institution',
              ],
            },
          ],
        },
        {
          heading: '6. Cancellation Policy',
          blocks: [
            { type: 'p', text: 'You may cancel your subscription at any time. After cancellation:' },
            {
              type: 'ul',
              items: [
                'You will continue to have access to paid features until the end of your current billing period',
                'Your subscription will not automatically renew or be charged for the next period',
                'No additional fees will be incurred for cancellation',
                'No refund will be issued for the portion of the subscription period already used',
              ],
            },
            { type: 'p', text: 'To cancel your subscription, you can use the subscription management page provided by Paddle, or contact our support team for assistance.' },
          ],
        },
        {
          heading: '7. Non-Refundable Situations',
          blocks: [
            { type: 'p', text: 'Refunds do not apply in the following situations:' },
            {
              type: 'ul',
              items: [
                'Subscriptions past the 14-day refund guarantee period',
                'Renewed subscriptions (the refund guarantee applies only to the initial subscription)',
                'Accounts terminated for violating the Terms of Service',
                'Services used for more than half of the subscription period',
              ],
            },
          ],
        },
        {
          heading: '8. Policy Changes',
          blocks: [
            { type: 'p', text: 'We reserve the right to modify this Refund Policy at any time. The revised policy will take effect upon posting on this page, and the "last updated" date will be updated. We recommend reviewing this policy periodically.' },
          ],
        },
        {
          heading: '9. Contact Us',
          blocks: [
            { type: 'p', text: 'If you have any questions about this Refund Policy or need to request a refund, please contact us at:' },
            { type: 'contact' },
            { type: 'p', text: 'We will respond to your inquiry as soon as possible. Thank you for your support of Dogtor!' },
          ],
        },
      ],
    },
  },
}

// The international app sells Dogtor Pro through both stores in each
// country's own currency, so the Taiwan terms' NT$ prices and iPhone-only
// instructions are replaced. Everything else in the English terms applies.
const GLOBAL_SUBSCRIPTION_SECTION = {
  heading: '12. Paid Subscriptions and Auto-Renewal',
  blocks: [
    {
      type: 'sub',
      heading: '(1) Subscription Plans and Pricing',
      blocks: [
        { type: 'p', text: 'The Service offers an optional auto-renewing subscription, **Dogtor Pro**, purchased inside the app. Available plans, any free trial, and prices in your local currency are shown on the in-app purchase page and in the App Store or Google Play before you confirm a purchase.' },
      ],
    },
    {
      type: 'sub',
      heading: '(2) Auto-Renewal and Billing',
      blocks: [
        { type: 'p', text: 'Payment is charged to your Apple ID or Google Play account when you confirm the purchase, or when any free trial ends. The subscription **renews automatically** unless you turn off auto-renewal at least 24 hours before the end of the current period; your account will be charged for renewal within 24 hours before the current period ends.' },
      ],
    },
    {
      type: 'sub',
      heading: '(3) Cancellation and Refunds',
      blocks: [
        { type: 'p', text: 'You can manage or cancel your subscription at any time in your device\'s subscription settings: on iPhone or iPad, Settings → your name → Subscriptions; on Android, the Google Play Store app → Profile → Payments & subscriptions → Subscriptions. Deleting the app does not cancel a subscription. If you cancel during a subscription period, you keep access until that period ends.' },
        { type: 'p', text: 'Canceling during a free trial will not result in any charges. Refunds are handled by Apple or Google under their respective refund policies.' },
      ],
    },
  ],
}

function globalLegal() {
  const en = legalContent.en
  return {
    ...en,
    terms: {
      ...en.terms,
      sections: en.terms.sections.map((section) =>
        section.heading?.startsWith('12.') ? GLOBAL_SUBSCRIPTION_SECTION : section
      ),
    },
  }
}

export function getLegalMessages(locale, market = 'tw') {
  if (market === 'global') return globalLegal()
  return legalContent[locale] || legalContent['zh-TW']
}
