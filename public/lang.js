const entries = `
brand|Ксенія Гурська|Ксения Гурская|Ksenia Hurska|Ksenia Hurska
practice|Міжнародна практика|Международная практика|Internationale Praxis|International practice
services|Послуги|Услуги|Leistungen|Services
process|Як ми працюємо|Как мы работаем|So arbeiten wir|How it works
reviews|Відгуки|Отзывы|Stimmen|Reviews
desk|Кабінет|Кабинет|Mein Bereich|My account
hero|Ваші документи|Ваши документы|Ihre Unterlagen|Your documents
hero2|без кордонів.|без границ.|ohne Grenzen.|across borders.
intro|Допоможу розібратися із запитом, зібрати матеріали та підготувати документи для України, Німеччини й інших країн.|Помогу разобраться с запросом, собрать материалы и подготовить документы для Украины, Германии и других стран.|Ich kläre mit Ihnen Ihr Anliegen und unterstütze Sie bei der Vorbereitung Ihrer Unterlagen für die Ukraine, Deutschland und weitere Länder.|I help you clarify your request, gather the right information and prepare paperwork for Ukraine, Germany and beyond.
themisAlt|Скульптура Феміди з терезами правосуддя|Скульптура Фемиды с весами правосудия|Skulptur der Justitia mit Waage|Sculpture of Lady Justice holding scales
artCaption|Ясність у кожному кроці|Ясность на каждом шаге|Klarheit bei jedem Schritt|Clarity at every step
open|Подати звернення|Подать обращение|Anfrage stellen|Start a case
ua|Україна|Украина|Ukraine|Ukraine
de|Німеччина|Германия|Deutschland|Germany
other|Інші країни|Другие страны|Weitere Länder|Other countries
serviceTitle|З чим я допомагаю|С чем я помогаю|Wie ich Sie unterstütze|How I can help
s1|Заяви та звернення|Заявления и обращения|Anträge und Schreiben|Applications and letters
d1|Уточнюємо адресата й мету та готуємо текст звернення українською.|Уточняем адресата и цель, готовим текст обращения на украинском.|Wir klären Empfänger und Ziel und bereiten Ihr Schreiben auf Ukrainisch vor.|We identify the recipient and purpose and prepare your letter in Ukrainian.
s2|Документи для установ Німеччини|Документы для учреждений Германии|Unterlagen für deutsche Stellen|Documents for German authorities
d2|Jobcenter, Sozialamt, Krankenkasse, Wohngeldstelle, Familienkasse: впорядкування відомостей, формулярів і звернень.|Jobcenter, Sozialamt, Krankenkasse, Wohngeldstelle, Familienkasse: сведения, формуляры и обращения.|Jobcenter, Sozialamt, Krankenkasse, Wohngeldstelle, Familienkasse: Angaben, Formulare und Schreiben.|Jobcenter, Sozialamt, Krankenkasse, Wohngeldstelle and Familienkasse: details, forms and letters.
s3|Міжнародні запити|Международные запросы|Internationale Anliegen|Cross-border requests
d3|Визначаємо країну та установу, погоджуємо перелік матеріалів і терміни.|Определяем страну и ведомство, согласуем список материалов и сроки.|Wir klären Land und Behörde und stimmen Unterlagen und Zeitplan mit Ihnen ab.|We establish the country and authority, then agree on materials and timing.
processTitle|Від першого запитання до готового документа|От первого вопроса до готового документа|Von der ersten Frage zum fertigen Dokument|From the first question to the finished document
processIntro|Зрозумілий процес і місце, де видно стан вашого звернення.|Понятный процесс и место, где виден статус обращения.|Ein klarer Ablauf und ein Bereich, in dem Sie den Stand Ihrer Anfrage sehen.|A clear process and a place to follow your request.
step1|Розбираємо запит|Разбираем запрос|Anliegen klären|Clarify the request
stepText1|Визначаємо країну, установу та мету звернення.|Определяем страну, ведомство и цель обращения.|Wir klären Land, Behörde und Ziel Ihres Anliegens.|We identify the country, authority and purpose.
step2|Збираємо відомості|Собираем сведения|Angaben sammeln|Gather details
stepText2|Уточнюємо відсутню інформацію та перелік матеріалів.|Уточняем недостающую информацию и список материалов.|Wir ergänzen fehlende Angaben und ordnen die Unterlagen.|We clarify missing details and organise the materials.
step3|Готуємо результат|Готовим результат|Ergebnis vorbereiten|Prepare the result
stepText3|Готуємо документи та повідомляємо про стан роботи.|Готовим документы и сообщаем о ходе работы.|Wir bereiten die Unterlagen vor und halten Sie auf dem Laufenden.|We prepare the documents and keep you informed.
sample|Приклад відгуку|Пример отзыва|Beispielstimme|Illustrative review
reviewDemo|Демонстраційний приклад · тексти для макета|Демонстрационный пример · тексты для макета|Demonstrationsbeispiel · Texte für das Layout|Illustrative demo · layout examples
reviewPrompt|Поділіться враженням|Поделитесь впечатлением|Teilen Sie Ihre Erfahrung|Share your experience
reviewCta|Справжні відгуки проходять модерацію. Увійдіть або створіть акаунт, щоб залишити свій.|Настоящие отзывы проходят модерацию. Войдите или создайте аккаунт, чтобы оставить свой.|Echte Bewertungen werden moderiert. Melden Sie sich an oder erstellen Sie ein Konto, um Ihre zu hinterlassen.|Real reviews are moderated. Sign in or create an account to leave yours.
r1|Після першої розмови я знала, які документи підготувати для мого звернення.|После первой беседы я знала, какие документы подготовить для обращения.|Nach dem ersten Gespräch wusste ich, welche Unterlagen ich vorbereiten sollte.|After our first conversation I knew which documents to gather.
r2|Зручно відкрити кабінет і побачити, на якому етапі моя справа.|Удобно открыть кабинет и увидеть, на каком этапе моё дело.|In meinem Bereich konnte ich direkt sehen, wie weit mein Anliegen war.|I could open my account and see where my case stood.
write|Написати відгук|Написать отзыв|Bewertung schreiben|Write a review
login|Увійти|Войти|Anmelden|Sign in
register|Створити акаунт|Создать аккаунт|Registrieren|Create account
name|Ім’я|Имя|Name|Name
password|Пароль|Пароль|Passwort|Password
length|Щонайменше 12 символів|Не менее 12 символов|Mindestens 12 Zeichen|At least 12 characters
logout|Вийти|Выйти|Abmelden|Sign out
cases|Справи|Дела|Vorgänge|Cases
clients|Клієнти|Клиенты|Klienten|Clients
client|Клієнт|Клиент|Klient|Client
owner|Кабінет Ксенії|Кабинет Ксении|Ksenias Verwaltung|Ksenia’s workspace
empty|Записів поки немає.|Записей пока нет.|Noch keine Einträge.|No entries yet.
region|Країна|Страна|Land|Country
title|Тема звернення|Тема обращения|Betreff|Subject
details|Опишіть ситуацію|Опишите ситуацию|Schildern Sie Ihr Anliegen|Describe your situation
send|Надіслати|Отправить|Senden|Send
new|Отримано|Получено|Eingegangen|Received
working|В роботі|В работе|In Bearbeitung|In progress
waiting|Потрібні уточнення|Нужны уточнения|Rückfrage offen|Details needed
done|Завершено|Завершено|Abgeschlossen|Completed
note|Коментар для клієнта|Комментарий для клиента|Nachricht an den Klienten|Note to client
save|Зберегти|Сохранить|Speichern|Save
status|Стан справи|Статус дела|Bearbeitungsstand|Case status
alias|Публічне ім’я|Публичное имя|Öffentlicher Name|Public name
review|Текст відгуку|Текст отзыва|Bewertung|Review
pending|На модерації|На модерации|Zur Freigabe|Awaiting review
publish|Опублікувати|Опубликовать|Veröffentlichen|Publish
hide|Приховати|Скрыть|Ausblenden|Hide
ask|Запитати асистента Ксенії|Спросить ассистента Ксении|Ksenias Assistenten fragen|Ask Ksenia’s assistant
askAi|Запитати ШІ|Спросить ИИ|KI fragen|Ask AI
askKsenia|Запитати Ксенію|Спросить Ксению|Ksenia fragen|Ask Ksenia
personal|Особисте звернення|Личное обращение|Persönliche Anfrage|Personal request
humanText|Напишіть Ксенії особисто. Ваше запитання з’явиться у її кабінеті, а відповідь — тут після перевірки.|Напишите Ксении лично. Ваш вопрос появится в её кабинете, а ответ — здесь после проверки.|Schreiben Sie Ksenia persönlich. Ihre Frage erscheint in ihrem Bereich, die Antwort später hier.|Write to Ksenia personally. Your question will appear in her workspace, and her reply will appear here.
ai|ШІ-асистент Ксенії|ИИ-ассистент Ксении|Ksenias KI-Assistent|Ksenia’s AI assistant
aiText|Опишіть запит, країну та установу. ШІ-асистент допоможе з наступними кроками. Не надсилайте номери документів.|Опишите вопрос, страну и ведомство. ИИ-ассистент поможет определить следующие шаги. Не отправляйте номера документов.|Beschreiben Sie Ihr Anliegen, Land und Behörde. Der KI-Assistent hilft bei den nächsten Schritten. Bitte keine Dokumentennummern senden.|Describe your question, country and authority. The AI assistant will help with next steps. Please do not send document numbers.
question|Ваше запитання|Ваш вопрос|Ihre Frage|Your question
questionSent|Запитання надіслано Ксенії.|Вопрос отправлен Ксении.|Ihre Frage wurde an Ksenia gesendet.|Your question was sent to Ksenia.
answerPending|Очікуємо відповіді Ксенії.|Ожидаем ответа Ксении.|Warten auf Ksenias Antwort.|Waiting for Ksenia’s reply.
offline|ШІ-чат ще не підключено. Спробуйте пізніше.|ИИ-чат ещё не подключён. Попробуйте позже.|Der KI-Chat ist noch nicht verbunden. Bitte versuchen Sie es später.|The AI chat is not connected yet. Please try again later.
ai_auth|Ключ ШІ-сервісу відхилено. Повідомте власницю сайту.|Ключ ИИ-сервиса отклонён. Сообщите владелице сайта.|Der KI-Schlüssel wurde abgelehnt. Bitte informieren Sie die Betreiberin.|The AI key was rejected. Please tell the site owner.
ai_access|ШІ-модель недоступна для цього проєкту. Повідомте власницю сайту.|ИИ-модель недоступна для этого проекта. Сообщите владелице сайта.|Das KI-Modell ist für dieses Projekt nicht verfügbar. Bitte informieren Sie die Betreiberin.|The AI model is unavailable for this project. Please tell the site owner.
ai_quota|Ліміт або баланс ШІ-сервісу вичерпано. Спробуйте пізніше.|Лимит или баланс ИИ-сервиса исчерпан. Попробуйте позже.|Das Guthaben oder Limit des KI-Dienstes ist aufgebraucht. Bitte versuchen Sie es später.|The AI service balance or limit is exhausted. Please try again later.
ai_rate|ШІ-сервіс тимчасово обмежив запити. Спробуйте пізніше.|ИИ-сервис временно ограничил запросы. Попробуйте позже.|Der KI-Dienst begrenzt Anfragen vorübergehend. Bitte versuchen Sie es später.|The AI service is temporarily limiting requests. Please try again later.
ai_network|Немає зв’язку з ШІ-сервісом. Спробуйте пізніше.|Нет связи с ИИ-сервисом. Попробуйте позже.|Der KI-Dienst ist nicht erreichbar. Bitte versuchen Sie es später.|The AI service cannot be reached. Please try again later.
ai_unavailable|ШІ-сервіс не зміг відповісти. Спробуйте пізніше.|ИИ-сервис не смог ответить. Попробуйте позже.|Der KI-Dienst konnte nicht antworten. Bitte versuchen Sie es später.|The AI service could not respond. Please try again later.
themeLight|Світла тема|Светлая тема|Helles Design|Light theme
themeDark|Темна тема|Тёмная тема|Dunkles Design|Dark theme
saved|Збережено|Сохранено|Gespeichert|Saved
submitted|Відгук передано на модерацію.|Отзыв отправлен на модерацию.|Bewertung zur Freigabe übermittelt.|Review sent for moderation.
unavailable|Сервіс тимчасово недоступний. Спробуйте ще раз.|Сервис временно недоступен. Попробуйте ещё раз.|Dienst vorübergehend nicht erreichbar. Bitte erneut versuchen.|Service temporarily unavailable. Please try again.
invalid|Перевірте заповнені поля.|Проверьте заполненные поля.|Bitte prüfen Sie Ihre Angaben.|Please check the form.
credentials|Перевірте пошту й пароль.|Проверьте почту и пароль.|Prüfen Sie E-Mail und Passwort.|Check your email and password.
taken|Цю пошту вже зареєстровано.|Эта почта уже зарегистрирована.|Diese E-Mail ist bereits registriert.|This email is already registered.
limit|Ліміт запитів вичерпано. Спробуйте пізніше.|Лимит запросов исчерпан. Попробуйте позже.|Anfragelimit erreicht. Versuchen Sie es später.|Request limit reached. Please try later.
denied|Доступ обмежено.|Доступ ограничен.|Zugriff eingeschränkt.|Access restricted.
wait|Зачекайте…|Подождите…|Bitte warten…|Please wait…
about|Про Ксенію|О Ксении|Über Ksenia|About Ksenia
bio1|Ксенія Гурська має вищу юридичну освіту, ступінь магістра та близько п’яти років професійного досвіду в державних структурах.|Ксения Гурская имеет высшее юридическое образование, степень магистра и около пяти лет профессионального опыта в государственных структурах.|Ksenia Hurska hat einen juristischen Masterabschluss und rund fünf Jahre Berufserfahrung in staatlichen Einrichtungen.|Ksenia Hurska has a master’s degree in law and around five years of professional experience in government institutions.
bio2|Її практика охоплює опрацювання адміністративної та юридичної інформації, підготовку документів, аналітичне впорядкування матеріалів та складання індивідуальних звернень. Ксенія супроводжує клієнтів в Україні та за кордоном.|Её работа включает обработку административной и юридической информации, подготовку документов, анализ и систематизацию материалов, составление индивидуальных обращений. Ксения сопровождает клиентов в Украине и за рубежом.|Ihre Tätigkeit umfasst die Bearbeitung administrativer und rechtlicher Informationen, Dokumentenvorbereitung, Analyse und individuelle Schreiben. Sie begleitet Klienten in der Ukraine und im Ausland.|Her work includes processing administrative and legal information, preparing documents, organising materials and drafting individual requests. She supports clients in Ukraine and abroad.
bio3|У роботі Ксенія дотримується точності, конфіденційності, системності та індивідуального підходу. Спочатку з’ясовує мету й обставини звернення, потім погоджує необхідні матеріали та етапи роботи.|В работе Ксения придерживается точности, конфиденциальности, системного и индивидуального подхода. Сначала уточняет цель и обстоятельства обращения, затем согласует материалы и этапы работы.|Sie arbeitet präzise, vertraulich, strukturiert und individuell. Zuerst klärt sie Ziel und Umstände, dann stimmt sie Unterlagen und Arbeitsschritte ab.|She works with precision, confidentiality, structure and individual attention. She first clarifies the purpose and circumstances, then agrees on materials and next steps.
guestIntro|Щоб написати Ксенії або запитати ШІ, введіть лише своє ім’я. Листування буде доступне в цьому браузері 30 днів. Для спільної роботи над справою створіть акаунт.|Чтобы написать Ксении или спросить ИИ, введите только имя. Переписка будет доступна в этом браузере 30 дней. Для работы по делу создайте аккаунт.|Geben Sie nur Ihren Namen ein, um Ksenia oder die KI zu fragen. Der Verlauf bleibt in diesem Browser 30 Tage verfügbar. Für die Zusammenarbeit an einem Fall erstellen Sie ein Konto.|Enter just your name to ask Ksenia or the AI. This browser keeps the conversation for 30 days. Create an account to work on a case together.
guestMessages|Листування з Ксенією|Переписка с Ксенией|Nachrichten mit Ksenia|Messages with Ksenia
guestInbox|Повідомлення від гостей|Сообщения гостей|Nachrichten von Gästen|Guest messages
message|Ваше повідомлення|Ваше сообщение|Ihre Nachricht|Your message
guest_missing|Введіть ім’я, щоб почати розмову.|Введите имя, чтобы начать разговор.|Bitte geben Sie Ihren Namen ein.|Enter your name to start.
refresh|Оновити повідомлення|Обновить сообщения|Nachrichten aktualisieren|Refresh messages
guestSent|Повідомлення надіслано Ксенії.|Сообщение отправлено Ксении.|Nachricht an Ksenia gesendet.|Message sent to Ksenia.
aiPrivacy|Не надсилайте ШІ персональні дані чи документи. Для приватного питання напишіть Ксенії.|Не отправляйте ИИ персональные данные или документы. Для личного вопроса напишите Ксении.|Senden Sie der KI keine personenbezogenen Daten oder Dokumente. Schreiben Sie Ksenia bei privaten Anliegen.|Do not send personal data or documents to the AI. Write to Ksenia for private matters.
ownerSetup|Перший вхід власниці|Первый вход владелицы|Erster Zugang der Inhaberin|Owner’s first sign-in
setupCode|Код налаштування|Код настройки|Einrichtungscode|Setup code
`;
export const locales=Object.fromEntries(['uk','ru','de','en'].map((lang,i)=>[lang,Object.fromEntries(entries.trim().split('\n').map(line=>{const cells=line.split('|');return [cells[0],cells[i+1]]}))]));
