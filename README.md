# Kanban Task Manager

**Kanban Task Manager** - вебзастосунок для керування задачами та проєктами у форматі Kanban-дошок. Користувач може створювати власні дошки, організовувати задачі за статусами, призначати відповідальних, встановлювати пріоритети та перемикатися між Kanban і List режимами.

Проєкт створений у межах індивідуального завдання з дисципліни "Розробка вебзастосунків на React". Основний акцент зроблено на використанні сучасних можливостей React, управлінні станом, роботі з API, доступності інтерфейсу та тестуванні.

## Інформація про проєкт

- **Дисципліна:** Розробка вебзастосунків на React.
- **Заявлений рівень:** A.
- **Демо:** https://kanban-task-manager-kappa-six.vercel.app/
- **Репозиторій:** https://github.com/Shoro749/kanban-task-manager

## Можливості

### Дошки
- Перегляд усіх доступних дошок на сторінці Overview.
- Створення нових дошок.
- Перейменування та видалення дошок.
- Окремий список задач для кожної дошки.
- Збереження локальних дошок і задач у `localStorage`.
- Одна дошка використовує DummyJSON API, інші працюють із локальними даними.

### Задачі
- Створення, редагування та видалення задач.
- Зміна статусу задачі.
- Встановлення пріоритету: Low, Medium або High.
- Призначення відповідального користувача.
- Додавання опису до задачі.
- Пошук за назвою задачі.
- Фільтрація за пріоритетом.

### Інтерфейс
- Два режими відображення: Kanban Board і List.
- Окремі колонки для кожного статусу: To Do, In Progress та Done.
- Форми з валідацією.
- Стани завантаження, помилок і порожніх списків.
- Керування основними сценаріями за допомогою клавіатури.
- Адаптивний темний інтерфейс.

## Технології

| Технологія | Призначення |
|---|---|
| React 19 | Побудова користувацького інтерфейсу |
| TypeScript 6 | Типізація та перевірка коду |
| Vite 8 | Development server та production build |
| React Router 8 | Клієнтська маршрутизація |
| TanStack Query 5 | Завантаження та кешування серверних даних, мутації |
| Zustand 5 | Спільний стан дошок, локальних задач і режиму відображення |
| React Context + useReducer | Управління фільтрами |
| React Hook Form | Управління формами |
| Zod 4 | Валідація даних форм |
| Vitest 4 | Автоматизоване тестування |
| React Testing Library | Тестування поведінки інтерфейсу |
| jest-axe | Перевірка доступності |
| DummyJSON | API для задач і користувачів |

## Запуск проєкту

### Вимоги

- Node.js 24 або новіший.
- npm.
- Підключення до інтернету для роботи з DummyJSON API.

### Встановлення

```bash
git clone https://github.com/Shoro749/kanban-task-manager.git
cd kanban-task-manager
npm install
```

### Development

```bash
npm run dev
```

Vite виведе адресу локального сервера в термінал.

### Production build

```bash
npm run build
npm run preview
```

## Доступні npm-команди

| Команда | Призначення |
|---|---|
| `npm run dev` | Запуск development server |
| `npm test` | Запуск усіх тестів |
| `npm run test:watch` | Запуск тестів у watch mode |
| `npm run lint` | Перевірка коду ESLint |
| `npm run lint:fix` | Автоматичне виправлення ESLint-помилок |
| `npm run format` | Форматування файлів через Prettier |
| `npm run format:check` | Перевірка форматування |
| `npm run build` | Перевірка TypeScript та створення production build |
| `npm run preview` | Перегляд production build локально |

## Структура проєкту

```text
src/
├── api/
│   ├── http.ts
│   ├── tasks.ts
│   ├── users.ts
│   ├── http.test.ts
│   └── tasks.test.ts
│
├── app/
│   ├── App.tsx
│   ├── AppLayout.tsx
│   ├── AppRouter.tsx
│   └── queryClient.ts
│
├── components/
│   ├── BoardToolbar.tsx
│   ├── BoardView.tsx
│   ├── Sidebar.tsx
│   ├── TaskCard.tsx
│   ├── TaskColumn.tsx
│   └── TaskForm.tsx
│
├── context/
│   ├── BoardFiltersProvider.tsx
│   └── boardFiltersContext.ts
│
├── data/
│   ├── boards.ts
│   └── tasks.ts
│
├── hooks/
│   ├── useBoardFilters.ts
│   └── useBoardWorkspace.ts
│
├── pages/
│   ├── BoardPage.tsx
│   ├── NotFoundPage.tsx
│   ├── OverviewPage.tsx
│   └── TaskDetailsPage.tsx
│
├── schemas/
│   └── taskFormSchema.ts
│
├── stores/
│   ├── boardStore.ts
│   ├── boardStore.test.ts
│   └── boardViewStore.ts
│
├── test/
│   ├── board.test.tsx
│   └── setup.ts
│
└── types/
    ├── board.ts
    ├── task.ts
    └── user.ts
```

## Архітектура застосунку

### Дерево компонентів

Дерево показує основну структуру React-компонентів та їх вкладеність.

```mermaid
flowchart TD
    App --> QCP[QueryClientProvider]
    QCP --> BFP[BoardFiltersProvider]
    BFP --> RP[RouterProvider]

    RP --> AL[AppLayout]
    AL --> Sidebar
    AL --> Outlet

    Outlet --> Overview[OverviewPage]
    Outlet --> BoardPage
    Outlet --> Details[TaskDetailsPage]
    Outlet --> NotFound[NotFoundPage]

    BoardPage --> BW[BoardWorkspace]
    BoardPage --> LBW[LocalBoardWorkspace]

    BW --> BV[BoardView]
    LBW --> BV

    BV --> Toolbar[BoardToolbar]
    BV --> Display[BoardTaskDisplay]
    BV --> Form[TaskForm]

    Display --> Column[TaskColumn]
    Column --> Card[TaskCard]
    Display --> ListCard[TaskCard - List mode]
```

### Потік даних та управління станом

У застосунку використовуються декілька механізмів управління станом. Кожен відповідає за окрему частину даних.

```mermaid
flowchart TD
    User["Користувач"]

    subgraph Zustand["Zustand"]
        BS["boardStore<br/>Дошки та локальні задачі<br/>persist + localStorage"]
        BVS["boardViewStore<br/>Режим Board / List"]
    end

    subgraph Context["React Context + useReducer"]
        FC["BoardFiltersContext<br/>Пошук та пріоритет"]
    end

    subgraph Query["TanStack Query"]
        QC["Query Cache<br/>API-задачі та користувачі"]
    end

    subgraph Workspace["Робоча логіка"]
        BW["BoardWorkspace"]
        LBW["LocalBoardWorkspace"]
        Hook["useBoardWorkspace<br/>Підготовка задач, фільтрація<br/>та стан форми"]
    end

    subgraph UI["Інтерфейс"]
        Toolbar["BoardToolbar"]
        BV["BoardView"]
        Display["BoardTaskDisplay"]
        Form["TaskForm"]
        Cards["TaskColumn / TaskCard"]
    end

    User -->|"Керування дошками"| BS
    BS -->|"Дані локальних дошок"| LBW

    User -->|"Перемикання режиму"| Toolbar
    Toolbar -->|"setViewMode"| BVS
    BVS -->|"viewMode"| Display

    User -->|"Пошук та фільтрація"| Toolbar
    Toolbar -->|"setSearch / setPriority"| FC
    FC -->|"filters через useBoardFilters"| BW
    FC -->|"filters через useBoardFilters"| LBW

    QC <-->|"useQuery / API-запити"| BW
    QC <-->|"useQuery / користувачі"| LBW

    BW -->|"sourceTasks, users, filters"| Hook
    LBW -->|"sourceTasks, users, filters"| Hook

    Hook -->|"Відфільтровані задачі та props"| BV
    BV --> Display
    Display --> Cards

    BV -->|"props"| Form
    User -->|"Відкрити / закрити форму"| BV
    Hook -->|"Стан форми та редагування"| BV

    Form -->|"onSaveTask"| Hook

    Hook -->|"Callbacks: onSaveTask / onStatusChange"| BW
    BW -->|"API mutations"| QC

    Hook -->|"Callbacks: onSaveTask / onStatusChange"| LBW
    LBW -->|"Zustand actions"| BS

    Cards -->|"onStatusChange / onDelete"| BV
    BV -->|"Callbacks"| BW
    BV -->|"Callbacks"| LBW

```

### Маршрутизація

Для навігації використовується React Router.

| Маршрут | Компонент | Призначення |
|---|---|---|
| `/` | `OverviewPage` | Огляд доступних дошок |
| `/boards/:boardId` | `BoardPage` | Перегляд конкретної дошки |
| `/tasks/:id` | `TaskDetailsPage` | Перегляд деталей задачі за ID |
| `*` | `NotFoundPage` | Сторінка для невідомих маршрутів |

`AppLayout` є спільним layout-компонентом, який містить Sidebar, верхню панель та `Outlet` для відображення поточної сторінки.

### Модель даних і джерела задач

Застосунок використовує два джерела даних.

**1. DummyJSON API**

API-дошка використовує `https://dummyjson.com/todos` для початкового завантаження задач та `https://dummyjson.com/users` для отримання користувачів.

Оскільки DummyJSON лише симулює операції запису, створені та змінені задачі не зберігаються на сервері. Для відображення результатів поточної сесії API-модуль підтримує локальні overrides. Після перезавантаження сторінки API-дошка знову отримує початкові серверні дані.

**2. Локальні дані**

Інші дошки використовують Zustand store та `localStorage`.

Структура `tasksByBoard` пов'язує список задач із конкретною дошкою:

```ts
type BoardStore = {
  boards: Board[]
  tasksByBoard: Record<string, LocalTask[]>
}
```

Завдяки цьому кожна дошка має незалежний набір задач. Створення, редагування, зміна статусу та видалення задач не впливають на інші дошки.

Для збереження стану використовується middleware `persist`:

```ts
persist(
  (set) => ({
    // store state and actions
  }),
  {
    name: 'orbit-board-storage',
    storage: createJSONStorage(() => localStorage),
  },
)
```

У застосунку підтримується одна API-дошка. Якщо її видалити, API-роль передається іншій дошці.

### Управління серверним станом — TanStack Query

`BoardPage` визначає поточну дошку та вибирає відповідний спосіб роботи з даними.

Для API-дошки використовується `BoardWorkspace`, який відповідає за:

- `useQuery` для отримання задач і користувачів;
- `useMutation` для створення, редагування та видалення задач;
- зміну статусу задач;
- обробку станів завантаження та помилок;
- інвалідацію кешу після успішних мутацій.

Після зміни даних викликається `invalidateQueries`, щоб TanStack Query оновив кеш.

Функції роботи з API винесені в окремі модулі `src/api/tasks.ts`, `src/api/users.ts` та `src/api/http.ts`.

Запити підтримують `AbortSignal`, а отримані відповіді перевіряються перед використанням у компонентах.

Для локальних дошок використовується `LocalBoardWorkspace`, який працює з Zustand. Обидва контейнери передають дані та обробники в один спільний `BoardView`.

### Глобальний стан — Zustand

У проєкті є два окремі Zustand stores.

**`boardStore.ts`**

Відповідає за:
- список дошок;
- створення, перейменування та видалення дошок;
- локальні задачі кожної дошки;
- створення, редагування та видалення локальних задач;
- збереження стану через `persist`.

**`boardViewStore.ts`**

Зберігає режим відображення задач:

```ts
export type BoardViewMode = 'board' | 'list'
```

`BoardToolbar` змінює режим, а `BoardTaskDisplay` читає його через Zustand selector. Компоненти можуть взаємодіяти зі спільним станом без передачі props через проміжні компоненти.

### Context + useReducer

Для пошуку та фільтрації задач використовується React Context разом із `useReducer`.

Стан фільтрів:

```ts
type BoardFiltersState = {
  search: string
  priority: TaskPriority | 'all'
}
```

Reducer підтримує три дії:

- `search-changed` — зміна пошукового запиту;
- `priority-changed` — зміна пріоритету;
- `filters-cleared` — скидання фільтрів.

`BoardFiltersProvider` надає стан та функції для його зміни. Доступ до контексту винесений у custom hook `useBoardFilters`.

Це дозволяє використовувати фільтри в різних компонентах без передавання значень через декілька рівнів props.

### Container / Presentational Pattern

Для розділення логіки та відображення використовується Container/Presentational Pattern.

**Container-компоненти:**
- `BoardPage` — визначає поточну дошку та обирає джерело даних.
- `BoardWorkspace` — працює із серверними даними, запитами та мутаціями.
- `LocalBoardWorkspace` — працює з локальними задачами через Zustand.

**Presentational-компоненти:**
- `BoardView` — основне відображення дошки.
- `TaskColumn` — окрема колонка Kanban.
- `TaskCard` — картка задачі.
- `TaskForm` — форма створення та редагування.

Контейнери передають готові дані, стани та callback-функції в компоненти відображення. Це дозволяє повторно використовувати один інтерфейс для різних джерел даних і не прив'язувати presentation-компоненти до API.

Такий підхід зменшує зв'язність між логікою отримання даних та UI.

### Форми — React Hook Form + Zod

Для створення та редагування задач використовується React Hook Form.

Схема `taskFormSchema.ts` визначає правила валідації через Zod:

- назва задачі обов'язкова;
- назва обрізається від зайвих пробілів і має містити від 1 до 100 символів;
- опис може містити до 300 символів;
- пріоритет повинен бути одним із `Low`, `Medium`, `High`;
- статус повинен відповідати одному з трьох станів;
- ID відповідального користувача має бути додатним цілим числом.

Для інтеграції використовується `zodResolver`.

Помилки валідації відображаються біля відповідних полів. Для доступності застосовуються `aria-invalid` та `aria-describedby`.

Діалог підтримує Escape для закриття, початкове встановлення фокуса, обмеження переходу Tab всередині форми та повернення фокуса до елемента, який відкрив діалог.

## Тестування

Для автоматизованого тестування використовуються Vitest, React Testing Library, `user-event`, jest-dom та jest-axe.

Поточний набір містить **25 тестів у 4 файлах**.

| Файл | Кількість | Що перевіряється |
|---|---:|---|
| `src/test/board.test.tsx` | 16 | Основні сценарії інтерфейсу та взаємодії |
| `src/stores/boardStore.test.ts` | 5 | Логіка Zustand store та збереження даних |
| `src/api/tasks.test.ts` | 2 | Робота API-функцій задач |
| `src/api/http.test.ts` | 2 | HTTP-клієнт, помилки та обробка запитів |
| **Разом** | **25** | |

Основні сценарії тестування:

- створення, редагування та видалення задач;
- валідація форми;
- пошук та фільтрація;
- перемикання Board/List;
- створення, перейменування та видалення дошок;
- незалежність задач різних дошок;
- збереження локальних даних;
- передача API-ролі після видалення дошки;
- стани завантаження, помилок та порожніх списків;
- клавіатурна взаємодія з діалогом;
- перевірка доступності через axe;
- перевірка API-запитів та HTTP-помилок.

API у компонентних тестах замінюється mock-функціями, а HTTP-тести використовують локальні об'єкти `Response`. Тому автоматизовані тести не потребують реального підключення до DummyJSON.

### Accessibility

Для перевірки доступності використовується `jest-axe`.

Перевіряються два основні стани:
- завантажена дошка;
- відкрита форма створення задачі.

У перевірених станах axe не виявляє порушень. Це не означає повної відповідності всім критеріям WCAG, але дозволяє виявляти частину поширених проблем доступності.

Окремо тестується клавіатурна навігація: відкриття діалогу, початковий фокус, перехід між елементами, закриття через Escape та повернення фокуса.

## Перевірка за допомогою axe DevTools

Додатково доступність інтерфейсу перевірялася за допомогою розширення axe DevTools у браузері.

Після виправлення виявлених порушень були повторно перевірені основні маршрути застосунку:

| Маршрут | Результат |
|---|---|
| `/` | 0 violations |
| `/boards/api-tasks` | 0 violations |
| `/boards/website-refresh` | 0 violations |
| `/boards/content-calendar` | 0 violations |
| `/tasks/1` | 0 violations |
| Невідомий маршрут | 0 violations |

Додатково перевірено відкриту форму створення задачі на сторінці дошки.

Під час перевірки та виправлення доступності були усунені такі проблеми:

- `color-contrast` — недостатній контраст другорядного тексту, підписів і елементів керування. Було скориговано кольори тексту в навігації, допоміжних підписах, статусах задач і формах.
- `label-content-name-mismatch` — невідповідність accessible name посилання видимому тексту.
- `link-name` — відсутність доступної назви посилання на логотип у мобільному представленні. Виправлення зберігає доступний текст посилання навіть тоді, коли його візуально приховано.

Після внесення змін перевірку було повторено. У перевірених маршрутах і станах axe DevTools не виявив порушень.

Результат: у перевірених станах axe DevTools не виявив порушень.

## Оптимізація продуктивності — React Profiler

Для аналізу повторних рендерів використовується React `<Profiler>`.

Було порівняно сценарій пошуку серед 30 задач до та після оптимізації.

Під час оптимізації:
- `useMemo` використано для повторно обчислюваних списків задач та фільтрації;
- `useCallback` стабілізує callback-функції;
- `React.memo` використовується для `TaskCard`;
- незмінені задачі можуть уникати зайвого повторного рендерингу.

Зафіксовані результати:

| Метрика | До оптимізації | Після оптимізації |
|---|---:|---:|
| Кількість update commits | 8 | 8 |
| Загальний `actualDuration` | 118.895 ms | 27.641 ms |
| Середній час одного update | 14.862 ms | 3.455 ms |

Зафіксоване зменшення сумарного `actualDuration` становить приблизно **76.8%**.

Вимірювання отримані через React Profiler у Vitest/jsdom на однаковому тестовому сценарії. Це не показники FPS або часу рендерингу в реальному браузері.

Для повторного вимірювання:

```bash
npm test -- --reporter=verbose --silent=false
```

У результатах шукайте `PROFILER_SEARCH_30_TASKS`.

## Розгортання

Проєкт використовує Vite, тому production build створюється в директорії `dist/`.

Файл `vercel.json` містить rewrite-правило для SPA-маршрутів. Воно дозволяє відкривати вкладені адреси, наприклад `/boards/website-refresh` або `/tasks/1`, без помилки 404 після прямого переходу чи перезавантаження сторінки.

Застосунок розгорнуто на Vercel:

https://kanban-task-manager-kappa-six.vercel.app/

Для перевірки production build:

```bash
npm run build
npm run preview
```

Для розгортання можна використати Vercel, підключивши GitHub-репозиторій та залишивши стандартні налаштування Vite.

## Виконання індивідуального завдання

**Заявлений рівень: A.**

У проєкті реалізовано вимоги всіх попередніх рівнів:

- **Рівень E:** Kanban-інтерфейс, відображення задач за статусами та основні операції з ними.
- **Рівень D:** компонентна структура застосунку та маршрутизація через React Router.
- **Рівень C:** Context + useReducer, custom hooks, React Hook Form, Zod та доступність форм.
- **Рівень B:** Zustand для управління спільним станом і Container/Presentational Pattern.
- **Рівень A:** TanStack Query, серверні мутації та інвалідація кешу, автоматизовані тести, перевірки доступності, оптимізація через React Profiler та документація.

## Використання AI

Під час розробки використовувалися такі AI-інструменти:

- **ChatGPT (GPT-6)** - аналіз вимог, обговорення архітектури, пояснення React-концепцій, пошук потенційних проблем та допомога з документацією.
- **GitHub Copilot** - AI-агент для роботи з кодом: аналіз структури проєкту, реалізація змін, виправлення помилок та допомога з тестуванням. Агент представив використану модель як **MAI Code 2 Flash**.

AI використовувався як допоміжний інструмент, а не як заміна самостійної розробки. Запропоновані зміни перевірялися, тестувалися та інтегрувалися в проєкт. Відповідальність за кінцеву реалізацію та розуміння коду залишається за автором проєкту.

---

**Автор:** [Shoro749](https://github.com/Shoro749)  
**Repository:** https://github.com/Shoro749/kanban-task-manager