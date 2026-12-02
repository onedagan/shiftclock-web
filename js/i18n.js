// Strings copied from the Android screens. Order in every entry: he, en, ru, ar.
const IDX = { he: 0, en: 1, ru: 2, ar: 3 };

const S = {
  appTitle: ['⏱ שעון נוכחות', '⏱ ShiftClock', '⏱ ShiftClock', '⏱ ShiftClock'],
  appName: ['שעון נוכחות', 'ShiftClock', 'ShiftClock', 'ShiftClock'],
  tabHome: ['בית', 'Home', 'Главная', 'الرئيسية'],
  tabAdd: ['הוספה', 'Add', 'Добавить', 'إضافة'],
  tabShifts: ['משמרות', 'Shifts', 'Смены', 'الورديات'],
  tabSettings: ['הגדרות', 'Settings', 'Настройки', 'الإعدادات'],
  titleAdd: ['⏱ הוספת משמרת', '⏱ Add Shift', '⏱ Новая смена', '⏱ إضافة وردية'],
  titleShifts: ['⏱ המשמרות שלי', '⏱ My Shifts', '⏱ Мои смены', '⏱ وردياتي'],
  titleSettings: ['⏱ הגדרות', '⏱ Settings', '⏱ Настройки', '⏱ الإعدادات'],
  editShift: ['עריכת משמרת', 'Edit Shift', 'Изменить смену', 'تعديل الوردية'],
  prev: ['הקודם', 'Previous', 'Назад', 'السابق'],
  next: ['הבא', 'Next', 'Вперёд', 'التالي'],
  back: ['חזור', 'Back', 'Назад', 'رجوع'],
  hours: ['שעות', 'Hours', 'Часы', 'ساعات'],
  shifts: ['משמרות', 'Shifts', 'Смены', 'ورديات'],
  gross: ['ברוטו', 'Gross', 'Брутто', 'الإجمالي'],
  net: ['נטו', 'Net', 'Нетто', 'الصافي'],
  monthBreakdown: ['📊 פירוט החודש', '📊 This Month', '📊 Итоги месяца', '📊 تفاصيل الشهر'],
  fixedAdditions: ['תוספות קבועות', 'Fixed additions', 'Надбавки', 'إضافات ثابتة'],
  bituach: ['ביטוח לאומי', 'National Insurance', 'Нац. страхование', 'التأمين الوطني'],
  health: ['מס בריאות', 'Health tax', 'Налог на здоровье', 'ضريبة الصحة'],
  incomeTax: ['מס הכנסה', 'Income tax', 'Подоходный налог', 'ضريبة الدخل'],
  estNet: ['נטו משוער', 'Estimated net', 'Нетто (оценка)', 'الصافي التقديري'],
  date: ['תאריך', 'Date', 'Дата', 'التاريخ'],
  startTime: ['התחלה', 'Start', 'Начало', 'بداية'],
  endTime: ['סיום', 'End', 'Конец', 'نهاية'],
  shiftType: ['סוג משמרת', 'Shift type', 'Тип смены', 'نوع الوردية'],
  saveShift: ['שמור משמרת', 'Save Shift', 'Сохранить', 'حفظ الوردية'],
  saveChanges: ['שמור שינויים', 'Save changes', 'Сохранить', 'حفظ التغييرات'],
  shiftSaved: ['המשמרת נשמרה ✓', 'Shift saved ✓', 'Смена сохранена ✓', 'تم حفظ الوردية ✓'],
  hoursUnit: ["ש'", 'h', 'ч', 'س'],
  ok: ['אישור', 'OK', 'ОК', 'موافق'],
  holiday: ['🎉 חג', '🎉 Holiday', '🎉 Праздник', '🎉 عطلة رسمية'],
  shabbatHint: ['🕯️ כולל תוספת שבת/חג', '🕯️ Includes Shabbat/holiday extra', '🕯️ С надбавкой за шаббат/праздник', '🕯️ يشمل إضافة السبت/العطلة'],
  fullReport: ['📊 דוח חודשי מלא', '📊 Full monthly report', '📊 Полный отчёт', '📊 التقرير الشهري الكامل'],
  noShifts: ['אין משמרות שמורות 📭', 'No shifts saved 📭', 'Нет смен 📭', 'لا توجد ورديات 📭'],
  clearMonth: ['נקה חודש', 'Clear Month', 'Очистить месяц', 'مسح الشهر'],
  confirmClear: ['נקה את החודש?', 'Clear month?', 'Очистить месяц?', 'مسح الشهر؟'],
  confirmText: ['כל המשמרות יימחקו.', 'All shifts will be deleted.', 'Все смены будут удалены.', 'ستُحذف جميع الورديات.'],
  yesDelete: ['כן, מחק', 'Yes, delete', 'Да, удалить', 'نعم، احذف'],
  deleteShiftQ: ['מחק משמרת?', 'Delete shift?', 'Удалить смену?', 'حذف الوردية؟'],
  delete: ['מחק', 'Delete', 'Удалить', 'حذف'],
  cancel: ['ביטול', 'Cancel', 'Отмена', 'إلغاء'],
  save: ['שמור', 'Save', 'Сохранить', 'حفظ'],
  saveError: ['שמירת הנתונים נכשלה. ייצא גיבוי ונסה לפתוח מחדש.', "Couldn't save your data. Export a backup and reopen the app.", 'Не удалось сохранить данные. Экспортируйте копию и откройте приложение заново.', 'تعذّر حفظ البيانات. صدّر نسخة احتياطية وأعد فتح التطبيق.'],

  // Report
  reportTitle: ['📊 דוח שעות חודשי', '📊 Monthly report', '📊 Отчёт за месяц', '📊 التقرير الشهري'],
  totalHours: ['שעות סה"כ', 'Total hours', 'Всего часов', 'مجموع الساعات'],
  byType: ['לפי סוג משמרת', 'By shift type', 'По типам смен', 'حسب نوع الوردية'],
  shiftsCount: ['משמרות', 'shifts', 'смен', 'ورديات'],
  breakdown: ['פירוט שכר', 'Pay Breakdown', 'Детализация', 'تفاصيل'],
  basePay: ['ש.נ. 100% (בסיס)', 'Base pay (100%)', 'Базовая оплата (100%)', 'الأجر الأساسي (100%)'],
  shiftExtra: ['תוספת משמרת', 'Shift extra', 'Надбавка смены', 'إضافة الوردية'],
  overtimePay: ['שעות נוספות', 'Overtime', 'Сверхурочные', 'ساعات إضافية'],
  shabbatPay: ['תוספת שבת/חג', 'Shabbat/holiday extra', 'Надбавка за шаббат/праздник', 'إضافة السبت/العطلة'],
  monthlyAdditions: ['תוספות חודשיות', 'Monthly additions', 'Ежемесячные надбавки', 'إضافات شهرية'],
  netPay: ['נטו לתשלום', 'Net pay', 'К выплате', 'صافي الدفع'],
  taxRates: ['📊 שיעורי מס', '📊 Tax rates', '📊 Ставки налогов', '📊 نسب الضرائب'],
  rateNi: ['3.5% / 12% מעל ₪7,522', '3.5% / 12% above ₪7,522', '3.5% / 12% свыше ₪7,522', '3.5% / 12% فوق ₪7,522'],
  rateHealth: ['3.1% / 5% מעל ₪7,522', '3.1% / 5% above ₪7,522', '3.1% / 5% свыше ₪7,522', '3.1% / 5% فوق ₪7,522'],
  rateTax: ['מדרגות 10%–47%', 'Brackets 10%–47%', 'Ступени 10%–47%', 'شرائح 10%–47%'],
  creditPoint: ['נקודת זיכוי', 'Tax credit point', 'Налоговый балл', 'نقطة الإعفاء'],
  creditValue: ['₪242 לחודש (2024)', '₪242 a month (2024)', '₪242 в месяц (2024)', '₪242 شهريًا (2024)'],
  shiftList: ['פירוט משמרות', 'Shift list', 'Список смен', 'قائمة الورديات'],

  // Settings
  language: ['🌐 שפה', '🌐 Language', '🌐 Язык', '🌐 اللغة'],
  darkMode: ['🌙 מצב כהה', '🌙 Dark mode', '🌙 Тёмная тема', '🌙 الوضع الداكن'],
  wage: ['שכר לשעה ₪', 'Hourly wage ₪', 'Ставка в час ₪', 'الأجر بالساعة ₪'],
  taxPoints: ['נקודות זיכוי', 'Tax points', 'Налог. баллы', 'نقاط الإعفاء'],
  taxBreakdown: ['📊 פירוט מסים', '📊 Tax breakdown', '📊 Детали налогов', '📊 تفاصيل الضرائب'],
  additions: ['➕ תוספות חודשיות', '➕ Monthly additions', '➕ Ежемесячные надбавки', '➕ إضافات شهرية'],
  infoRow: ['ℹ️ אודות · צור קשר · תנאים', 'ℹ️ About · Contact · Terms', 'ℹ️ О нас · Связь · Условия', 'ℹ️ حول · تواصل · الشروط'],
  addName: ['שם (נסיעות, הבראה...)', 'Name (travel, etc.)', 'Название (проезд и т.п.)', 'الاسم (مواصلات...)'],
  amount: ['סכום (₪)', 'Amount (₪)', 'Сумма (₪)', 'المبلغ (₪)'],
  addAddition: ['הוסף תוספת', 'Add addition', 'Добавить', 'إضافة'],
  noAdditions: ['אין תוספות קבועות', 'No fixed additions', 'Нет надбавок', 'لا توجد إضافات'],

  // Types & pay rules
  types: ['🗂️ סוגי משמרות', '🗂️ Shift types', '🗂️ Типы смен', '🗂️ أنواع الورديات'],
  payRules: ['⚖️ כללי שכר', '⚖️ Pay rules', '⚖️ Правила оплаты', '⚖️ قواعد الأجر'],
  addType: ['הוסף סוג', 'Add type', 'Добавить тип', 'إضافة نوع'],
  newType: ['סוג משמרת חדש', 'New shift type', 'Новый тип смены', 'نوع وردية جديد'],
  editType: ['עריכת סוג משמרת', 'Edit shift type', 'Изменить тип смены', 'تعديل نوع الوردية'],
  hidden: ['סוגים מוסתרים', 'Hidden types', 'Скрытые типы', 'أنواع مخفية'],
  restoreType: ['שחזר', 'Restore', 'Вернуть', 'استعادة'],
  moveUp: ['הזז למעלה', 'Move up', 'Вверх', 'تحريك لأعلى'],
  moveDown: ['הזז למטה', 'Move down', 'Вниз', 'تحريك لأسفل'],
  deleteTypeQ: ['למחוק את הסוג?', 'Delete this type?', 'Удалить тип?', 'حذف هذا النوع؟'],
  deleteTypeInfo: ['אם יש משמרות מסוג זה, הוא יוסתר במקום להימחק — המשמרות הקיימות לא ישתנו.', "If shifts use this type it is hidden instead of deleted — existing shifts don't change.", 'Если тип используется в сменах, он будет скрыт, а не удалён — сохранённые смены не изменятся.', 'إذا كانت هناك ورديات من هذا النوع فسيتم إخفاؤه بدل حذفه — لن تتغير الورديات المحفوظة.'],
  hiddenInUse: ['הסוג בשימוש במשמרות ולכן הוסתר', 'Type is used by shifts, so it was hidden', 'Тип используется в сменах, поэтому скрыт', 'النوع مستخدم في ورديات لذا تم إخفاؤه'],
  deleted: ['הסוג נמחק', 'Type deleted', 'Тип удалён', 'تم حذف النوع'],
  needOne: ['חייב להישאר לפחות סוג משמרת פעיל אחד', 'At least one active shift type is required', 'Нужен хотя бы один активный тип', 'يجب الإبقاء على نوع نشط واحد على الأقل'],
  paidLeave: ['חופשה בתשלום (שעות קבועות)', 'Paid leave (fixed hours)', 'Оплачиваемый отпуск (фикс. часы)', 'إجازة مدفوعة (ساعات ثابتة)'],
  paidLeaveShort: ['חופשה בתשלום', 'Paid leave', 'Оплач. отпуск', 'إجازة مدفوعة'],
  paidHours: ['שעות בתשלום', 'Paid hours', 'Оплачиваемые часы', 'الساعات المدفوعة'],
  name: ['שם', 'Name', 'Название', 'الاسم'],
  nameHint: ['השאר ריק לשם ברירת המחדל', 'Leave empty for the default name', 'Оставьте пустым для имени по умолчанию', 'اتركه فارغًا للاسم الافتراضي'],
  emoji: ["אימוג'י", 'Emoji', 'Эмодзи', 'رمز تعبيري'],
  color: ['צבע', 'Color', 'Цвет', 'اللون'],
  defStart: ['התחלה רגילה', 'Default start', 'Начало по умолч.', 'البداية الافتراضية'],
  defEnd: ['סיום רגיל', 'Default end', 'Конец по умолч.', 'النهاية الافتراضية'],
  extraPct: ['תוספת משמרת %', 'Shift extra %', 'Надбавка смены %', 'إضافة الوردية %'],
  nameRequired: ['יש להזין שם', 'Please enter a name', 'Введите название', 'يرجى إدخال اسم'],
  regularHours: ['שעות רגילות ביום לפני שעות נוספות', 'Regular hours per day before overtime', 'Обычные часы в день до сверхурочных', 'الساعات العادية يوميًا قبل الإضافي'],
  overtime: ['⏱ שעות נוספות', '⏱ Overtime', '⏱ Сверхурочные', '⏱ الساعات الإضافية'],
  ot1Hours: ['שעות במדרגה 1', 'Tier 1 hours', 'Часы уровня 1', 'ساعات المستوى 1'],
  ot1Pct: ['מדרגה 1 %', 'Tier 1 %', 'Уровень 1 %', 'المستوى 1 %'],
  ot2Pct: ['מדרגה 2 % (מעבר לכך)', 'Tier 2 % (beyond)', 'Уровень 2 % (далее)', 'المستوى 2 % (بعد ذلك)'],
  extraOnOt: ['תוספת המשמרת חלה גם על שעות נוספות', 'Shift extra % also applies to overtime hours', 'Надбавка смены действует и на сверхурочные', 'إضافة الوردية تنطبق أيضًا على الساعات الإضافية'],
  shabbat: ['🕯️ תוספת שבת/חג', '🕯️ Shabbat/holiday extra', '🕯️ Надбавка за шаббат/праздник', '🕯️ إضافة السبت/العطلة'],
  shabbatPct: ['אחוז תוספת', 'Extra %', 'Надбавка %', 'نسبة الإضافة %'],
  shabbatInfo: ['חלה על משמרות בשבת ועל משמרות שסומנו כחג, על כל השעות.', 'Applies to all hours of shifts on Saturday and of shifts marked as a holiday.', 'Действует на все часы смен в субботу и смен, отмеченных как праздник.', 'تنطبق على كل ساعات ورديات يوم السبت والورديات المعلَّمة كعطلة.'],
  rulesNote: ['השינויים חלים על משמרות חדשות. משמרות שמורות נשארות עם התעריפים שלפיהם חושבו.', 'Changes apply to new shifts. Saved shifts keep the rates they were calculated with.', 'Изменения действуют для новых смен. Сохранённые смены сохраняют свои ставки.', 'تنطبق التغييرات على الورديات الجديدة. تحتفظ الورديات المحفوظة بالأسعار التي حُسبت بها.'],

  // Fixed schedule
  schedule: ['📅 משמרות קבועות', '📅 Fixed schedule', '📅 Постоянный график', '📅 الجدول الثابت'],
  off: ['חופשי', 'Off', 'Выходной', 'راحة'],
  rotating: ['סידור מתחלף כל שבועיים', '2-week rotating schedule', 'Чередование раз в 2 недели', 'جدول متناوب كل أسبوعين'],
  rotatingInfo: ["שבוע א' הוא השבוע של תאריך ההתחלה, אחריו שבוע ב', וחוזר חלילה.", 'Week A is the week of the start date, then Week B, alternating.', 'Неделя A — неделя даты начала, затем неделя B, и так по очереди.', 'الأسبوع A هو أسبوع تاريخ البداية، ثم الأسبوع B، وهكذا بالتناوب.'],
  startDate: ["תאריך התחלה (שבוע א')", 'Start date (Week A)', 'Дата начала (неделя A)', 'تاريخ البداية (الأسبوع A)'],
  weekA: ["שבוע א'", 'Week A', 'Неделя A', 'الأسبوع A'],
  weekB: ["שבוע ב'", 'Week B', 'Неделя B', 'الأسبوع B'],
  chooseFor: ['משמרת ליום %s', 'Shift on %s', 'Смена: %s', 'وردية يوم %s'],
  hiddenType: ['(מוסתר)', '(hidden)', '(скрыт)', '(مخفي)'],
  howTo: ['הסידור משמש לכפתור "מלא חודש לפי סידור קבוע" בבית ובמשמרות.', 'The schedule is used by "Fill month from fixed schedule" on Home and Shifts.', 'График используется кнопкой «Заполнить месяц по графику» на главной и в сменах.', 'يُستخدم الجدول في زر "ملء الشهر حسب الجدول الثابت" في الرئيسية والورديات.'],
  fill: ['📅 מלא חודש לפי סידור קבוע', '📅 Fill month from fixed schedule', '📅 Заполнить месяц по графику', '📅 ملء الشهر حسب الجدول الثابت'],
  fillTitle: ['מילוי %s', 'Fill %s', 'Заполнить: %s', 'ملء %s'],
  fillConfirm: ['יתווספו %s משמרות לפי הסידור הקבוע.', '%s shifts will be added from your fixed schedule.', 'Будет добавлено смен по графику: %s.', 'ستتم إضافة %s وردية حسب الجدول الثابت.'],
  fillSkipped: ['%s ימים דולגו כי כבר יש בהם משמרת.', '%s days skipped because they already have a shift.', 'Пропущено дней, где смена уже есть: %s.', 'تم تخطي %s يومًا لأن فيها وردية بالفعل.'],
  fillRates: ['לכל משמרת: שעות ברירת המחדל של הסוג והתעריפים הנוכחיים.', "Each shift uses its type's default times and your current rates.", 'Каждая смена — со стандартным временем типа и текущими ставками.', 'كل وردية بالأوقات الافتراضية لنوعها وبالأسعار الحالية.'],
  fillNothing: ['אין מה להוסיף החודש – כל הימים בסידור כבר מלאים.', 'Nothing to add this month – every scheduled day already has a shift.', 'Добавлять нечего — все дни по графику уже заполнены.', 'لا شيء لإضافته هذا الشهر – كل أيام الجدول فيها ورديات.'],
  noSchedule: ['עדיין לא הוגדר סידור קבוע. להגדיר עכשיו?', 'No fixed schedule yet. Set one up now?', 'Постоянный график ещё не задан. Настроить сейчас?', 'لم يتم ضبط جدول ثابت بعد. هل تريد ضبطه الآن؟'],
  setUp: ['להגדרה', 'Set up', 'Настроить', 'إعداد'],
  addN: ['הוסף %s משמרות', 'Add %s shifts', 'Добавить (%s)', 'أضف %s وردية'],
  addedN: ['נוספו %s משמרות ✓', 'Added %s shifts ✓', 'Добавлено смен: %s ✓', 'تمت إضافة %s وردية ✓'],

  // Deductions
  deductions: ['➖ ניכויים חודשיים', '➖ Monthly deductions', '➖ Ежемесячные удержания', '➖ خصومات شهرية'],
  addDeduction: ['הוסף ניכוי', 'Add deduction', 'Добавить удержание', 'إضافة خصم'],
  quickAdd: ['הוספה מהירה', 'Quick add', 'Быстро добавить', 'إضافة سريعة'],
  noDeductions: ['אין ניכויים', 'No deductions', 'Нет удержаний', 'لا توجد خصومات'],
  editDeduction: ['עריכת ניכוי', 'Edit deduction', 'Изменить удержание', 'تعديل الخصم'],
  newDeduction: ['ניכוי חדש', 'New deduction', 'Новое удержание', 'خصم جديد'],
  modeFixed: ['סכום קבוע ₪', 'Fixed ₪', 'Фикс. ₪', 'مبلغ ثابت ₪'],
  modePercent: ['% מהברוטו', '% of gross', '% от брутто', '% من الإجمالي'],
  valuePct: ['אחוז (%)', 'Percent (%)', 'Процент (%)', 'النسبة (%)'],
  recognized: ['מוכר לצורכי מס', 'Recognized for tax', 'Учитывается для налога', 'معترف به ضريبيًا'],
  deleteDeductionQ: ['למחוק את הניכוי?', 'Delete this deduction?', 'Удалить удержание?', 'حذف هذا الخصم؟'],
  qPension: ['פנסיה', 'Pension', 'Пенсия', 'التقاعد'],
  qStudy: ['קרן השתלמות', 'Study fund', 'Учебный фонд', 'صندوق الدراسة'],
  qUnion: ['דמי חבר / ועד', 'Union fees', 'Профвзносы', 'رسوم النقابة'],
  qInsurance: ['ביטוח', 'Insurance', 'Страховка', 'تأمين'],
  qOther: ['אחר', 'Other', 'Другое', 'أخرى'],

  // Backup
  backupTitle: ['💾 גיבוי וייצוא', '💾 Backup & Export', '💾 Резервная копия и экспорт', '💾 النسخ الاحتياطي والتصدير'],
  export: ['ייצוא גיבוי', 'Export backup', 'Экспорт копии', 'تصدير نسخة احتياطية'],
  share: ['שיתוף גיבוי', 'Share backup', 'Поделиться копией', 'مشاركة النسخة الاحتياطية'],
  restore: ['שחזור מגיבוי', 'Restore from backup', 'Восстановить из копии', 'الاستعادة من نسخة احتياطية'],
  csv: ['ייצוא החודש לאקסל', 'Export month to Excel', 'Экспорт месяца в Excel', 'تصدير الشهر إلى Excel'],
  webNote: ['הנתונים נשמרים רק במכשיר זה, ללא גיבוי אוטומטי. מומלץ לייצא גיבוי מדי פעם.', 'Data is stored only on this device, with no automatic backup. Export a backup from time to time.', 'Данные хранятся только на этом устройстве, без автоматического копирования. Время от времени экспортируйте копию.', 'تُحفظ البيانات على هذا الجهاز فقط دون نسخ احتياطي تلقائي. صدّر نسخة احتياطية من حين لآخر.'],
  restoreTitle: ['שחזור נתונים', 'Restore data', 'Восстановление данных', 'استعادة البيانات'],
  restoreInfo: ['בקובץ: %s משמרות, %s תוספות. איך לשחזר?', 'The file has %s shifts and %s additions. How do you want to restore?', 'В файле: смен — %s, надбавок — %s. Как восстановить?', 'يحتوي الملف على %s وردية و%s إضافة. كيف تريد الاستعادة؟'],
  replaceWarn: ['החלפה מוחקת את כל המשמרות, התוספות וההגדרות הנוכחיות.', 'Replace deletes all current shifts, additions and settings.', 'Замена удалит все текущие смены, надбавки и настройки.', 'الاستبدال يحذف كل الورديات والإضافات والإعدادات الحالية.'],
  replace: ['החלף את כל הנתונים', 'Replace all data', 'Заменить все данные', 'استبدال كل البيانات'],
  merge: ['מיזוג (דלג על כפילויות)', 'Merge (skip duplicates)', 'Объединить (без дублей)', 'دمج (تخطي المكرر)'],
  restoreDone: ['שוחזרו %s משמרות (%s כפולות דולגו)', 'Restored %s shifts (%s duplicates skipped)', 'Восстановлено смен: %s (пропущено дублей: %s)', 'تمت استعادة %s وردية (تم تخطي %s مكررة)'],
  errTitle: ['לא ניתן לשחזר', "Can't restore", 'Невозможно восстановить', 'تعذّرت الاستعادة'],
  errNotBackup: ['הקובץ שנבחר אינו קובץ גיבוי של שעון נוכחות.', 'The selected file is not a ShiftClock backup.', 'Выбранный файл не является резервной копией ShiftClock.', 'الملف المحدد ليس نسخة احتياطية لـ ShiftClock.'],
  errNewer: ['הגיבוי נוצר בגרסה חדשה יותר של האפליקציה. עדכן את האפליקציה ונסה שוב.', 'This backup was made by a newer version of the app. Update the app and try again.', 'Копия создана более новой версией приложения. Обновите приложение и попробуйте снова.', 'أُنشئت هذه النسخة بإصدار أحدث من التطبيق. حدّث التطبيق وحاول مجددًا.'],
  errCorrupt: ['קובץ הגיבוי פגום ולא ניתן לשחזר ממנו.\n(%s)', "The backup file is damaged and can't be restored.\n(%s)", 'Файл копии повреждён и не может быть восстановлен.\n(%s)', 'ملف النسخة الاحتياطية تالف ولا يمكن استعادته.\n(%s)'],
  errRead: ['לא ניתן לקרוא את הקובץ.', "Couldn't read the file.", 'Не удалось прочитать файл.', 'تعذّرت قراءة الملف.'],
  noMonthShifts: ['אין משמרות בחודש הזה לייצוא', 'No shifts this month to export', 'Нет смен за этот месяц', 'لا توجد ورديات في هذا الشهر للتصدير'],
  csvHeaders: ['תאריך|יום|סוג משמרת|התחלה|סיום|שעות|בסיס|תוספת משמרת|שעות נוספות|סה"כ', 'Date|Day|Shift type|Start|End|Hours|Base|Shift extra|Overtime|Total', 'Дата|День|Тип смены|Начало|Конец|Часы|Базовая|Надбавка смены|Сверхурочные|Итого', 'التاريخ|اليوم|نوع الوردية|البداية|النهاية|الساعات|الأساس|إضافة الوردية|ساعات إضافية|المجموع'],
  csvShabbat: ['שבת/חג', 'Shabbat/holiday', 'Шаббат/праздник', 'السبت/العطلة'],
  csvTotal: ['סה"כ', 'Total', 'Итого', 'المجموع'],
  csvDeductionsTotal: ['סה"כ ניכויים', 'Total deductions', 'Итого удержаний', 'مجموع الخصومات'],

  // Info
  info: ['ℹ️ מידע', 'ℹ️ Info', 'ℹ️ Информация', 'ℹ️ معلومات'],
  about: ['אודות', 'About', 'О приложении', 'حول التطبيق'],
  contact: ['צור קשר', 'Contact', 'Связаться с нами', 'تواصل معنا'],
  terms: ['תנאי שימוש ופרטיות', 'Terms of Use & Privacy', 'Условия использования и конфиденциальность', 'شروط الاستخدام والخصوصية'],
  version: ['גרסה', 'Version', 'Версия', 'الإصدار'],
  description: ['אפליקציה למעקב אחר משמרות והערכת שכר לעובדי משמרות', 'An app for tracking shifts and estimating salary for shift workers', 'Приложение для учёта смен и примерного расчёта зарплаты для сменных работников', 'تطبيق لتتبع المناوبات وتقدير الراتب للعاملين بنظام المناوبات'],
  developedBy: ['פותח על ידי שרון דגן', 'Developed by Sharon Dagan', 'Разработчик: Шарон Даган', 'تطوير: شارون داغان'],
  contactIntro: ['יש שאלה, הצעה או בעיה? נשמח לשמוע.', "Have a question, suggestion or problem? We'd love to hear from you.", 'Есть вопрос, предложение или проблема? Будем рады услышать.', 'لديك سؤال أو اقتراح أو مشكلة؟ يسعدنا سماعك.'],
  sendEmail: ['שלח מייל', 'Send email', 'Написать письмо', 'إرسال بريد إلكتروني'],
  reportBug: ['דווח על תקלה', 'Report a bug', 'Сообщить об ошибке', 'الإبلاغ عن خطأ'],
  reportHint: ['גרסת האפליקציה ופרטי הדפדפן יצורפו אוטומטית', 'App version and browser details are included automatically', 'Версия приложения и данные браузера добавляются автоматически', 'يتم إرفاق إصدار التطبيق وبيانات المتصفح تلقائيًا'],
  describeBug: ['תאר את התקלה:', 'Describe the problem:', 'Опишите проблему:', 'صف المشكلة:'],
  appVersion: ['גרסת אפליקציה', 'App version', 'Версия приложения', 'إصدار التطبيق'],
  browser: ['דפדפן', 'Browser', 'Браузер', 'المتصفح'],
  term1: ['חישובי השכר הם הערכה בלבד ואינם מחליפים את תלוש השכר הרשמי.', 'Salary calculations are estimates only and do not replace the official payslip.', 'Расчёты зарплаты являются лишь оценкой и не заменяют официальный расчётный листок.', 'حسابات الراتب تقديرية فقط ولا تحل محل قسيمة الراتب الرسمية.'],
  term2: ['חישובי המס מבוססים על שיעורים כלליים ועשויים להיות שונים מהניכויים בפועל.', 'Tax calculations are based on general rates and may differ from actual deductions.', 'Налоговые расчёты основаны на общих ставках и могут отличаться от фактических удержаний.', 'حسابات الضرائب مبنية على نسب عامة وقد تختلف عن الاستقطاعات الفعلية.'],
  term3: ['כל הנתונים נשמרים במכשיר בלבד ושום מידע אינו נשלח לשרת.', 'All data is stored only on the device; nothing is sent to any server.', 'Все данные хранятся только на устройстве и не отправляются ни на какой сервер.', 'جميع البيانات محفوظة على الجهاز فقط ولا يُرسل أي شيء إلى أي خادم.'],
  term4: ['המפתח אינו אחראי להחלטות שהתקבלו על סמך החישובים.', 'The developer is not responsible for decisions made based on the calculations.', 'Разработчик не несёт ответственности за решения, принятые на основе расчётов.', 'المطوّر غير مسؤول عن القرارات المتخذة بناءً على الحسابات.'],
  term5: ['האפליקציה אינה אוספת מידע אישי.', 'No personal data is collected.', 'Приложение не собирает личные данные.', 'لا يتم جمع أي بيانات شخصية.'],
  privacyPolicy: ['🔒 מדיניות הפרטיות המלאה', '🔒 Full privacy policy', '🔒 Полная политика конфиденциальности', '🔒 سياسة الخصوصية الكاملة'],

  // Install guide (iPhone Safari)
  installRow: ['📲 הוספה למסך הבית', '📲 Add to Home Screen', '📲 На экран «Домой»', '📲 إضافة إلى الشاشة الرئيسية'],
  installLead: ['התקינו את שעון נוכחות כאפליקציה: מסך מלא, אייקון במסך הבית ועבודה בלי אינטרנט.', 'Install ShiftClock as an app: full screen, a Home Screen icon and offline use.', 'Установите ShiftClock как приложение: полный экран, значок и работа без интернета.', 'ثبّت ShiftClock كتطبيق: شاشة كاملة وأيقونة وعمل دون إنترنت.'],
  step1: ['לחצו על כפתור השיתוף בסרגל של Safari', "Tap the Share button in Safari's toolbar", 'Нажмите кнопку «Поделиться» на панели Safari', 'اضغط على زر المشاركة في شريط Safari'],
  step2: ['גללו ובחרו "הוסף למסך הבית"', 'Scroll and choose "Add to Home Screen"', 'Прокрутите и выберите «На экран “Домой”»', 'مرّر واختر "إضافة إلى الشاشة الرئيسية"'],
  step3: ['לחצו "הוסף", ופתחו את האפליקציה מהאייקון החדש', 'Tap "Add", then open the app from the new icon', 'Нажмите «Добавить» и откройте приложение с нового значка', 'اضغط "إضافة" ثم افتح التطبيق من الأيقونة الجديدة'],
  installData: ['חשוב: לאפליקציה במסך הבית יש אחסון נפרד מ-Safari. אם כבר הזנתם נתונים כאן, ייצאו גיבוי ושחזרו אותו באפליקציה.', 'Important: the Home Screen app has its own storage, separate from Safari. If you already entered data here, export a backup and restore it in the app.', 'Важно: у приложения на экране «Домой» своё хранилище, отдельное от Safari. Если вы уже ввели данные здесь, экспортируйте копию и восстановите её в приложении.', 'مهم: للتطبيق على الشاشة الرئيسية تخزين منفصل عن Safari. إذا أدخلت بيانات هنا فصدّر نسخة احتياطية واستعدها في التطبيق.'],
  continueSafari: ['המשך ב-Safari', 'Continue in Safari', 'Продолжить в Safari', 'المتابعة في Safari'],
};

export function t(key, lang, ...args) {
  const e = S[key];
  let s = e ? e[IDX[lang] ?? 0] : key;
  let i = 0;
  if (args.length) s = s.replace(/%s/g, () => String(args[i++]));
  return s;
}

export const allKeys = () => Object.entries(S);

export const isRtl = (lang) => lang === 'he' || lang === 'ar';

const LOCALE = { he: 'he-IL', en: 'en', ru: 'ru', ar: 'ar-u-nu-latn-ca-gregory' };
const fmt = (lang, opts, date) => new Intl.DateTimeFormat(LOCALE[lang] ?? 'he-IL', { ...opts, timeZone: 'UTC' }).format(date);

export const monthName = (year, month, lang) => `${fmt(lang, { month: 'long' }, new Date(Date.UTC(year, month - 1, 1)))} ${year}`;

export const weekdayName = (iso, lang, style = 'short') => fmt(lang, { weekday: style }, new Date(`${iso}T00:00:00Z`));

/** ISO day 1 (Monday) … 7 (Sunday). 2024-01-01 was a Monday. */
export const dayName = (isoDow, lang) => fmt(lang, { weekday: 'long' }, new Date(Date.UTC(2024, 0, isoDow)));

/** "2026-11-05" → "ה׳ 05/11". */
export const shortDate = (iso, lang) => `${weekdayName(iso, lang, lang === 'he' ? 'narrow' : 'short')} ${iso.slice(8, 10)}/${iso.slice(5, 7)}`;

const BUILT_IN = {
  morning: ['בוקר', 'Morning', 'Утро', 'صباح'],
  evening: ['ערב', 'Evening', 'Вечер', 'مساء'],
  night: ['לילה', 'Night', 'Ночь', 'ليل'],
  leave: ['חופשה', 'Vacation', 'Отпуск', 'إجازة'],
};

export const builtInLabel = (key, lang) => BUILT_IN[key]?.[IDX[lang] ?? 0] ?? '?';
export const typeLabel = (type, lang) => (type.name.trim() ? type.name : builtInLabel(type.builtInKey, lang));
export const typeTitle = (type, lang) => (type ? `${type.emoji} ${typeLabel(type, lang)}` : '❔');
