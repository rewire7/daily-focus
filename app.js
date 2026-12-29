// ===== Supabase 설정 =====
// Supabase 대시보드 → Project Settings → API(또는 Data API) 화면에서 복사해 넣는다.
// anon(public) key는 브라우저에 공개돼도 되는 키다. 실제 데이터 보호는 DB의 RLS 정책이 맡는다.
const SUPABASE_URL = 'https://hsiwgiszezheoqcvnhht.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhzaXdnaXN6ZXpoZW9xY3ZuaGh0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTM2MDkxODYsImV4cCI6MjEwOTE4NTE4Nn0.RBl8KxW1b29bgq9uLxmQ8W4TQfJ_IcF8IiacPz3tniI';
const SUPABASE_CONFIGURED = SUPABASE_URL.startsWith('https://');
const TODO_TABLE = 'todo_docs';
const TOKEN_REFRESH_MARGIN_SEC = 60; // 토큰 만료 60초 전이면 미리 갱신한다.

// ===== 상수 =====
const STORAGE_KEY = 'dailyfocus.todos.v1'; // 이 기기의 임시 캐시(빠른 첫 화면 + 오프라인 대비)
const STORAGE_VERSION = 1;
const SESSION_STORAGE_KEY = 'dailyfocus.session.v1';
const FILTERS_STORAGE_KEY = 'dailyfocus.filters.v1';
const THEME_STORAGE_KEY = 'dailyfocus.theme.v1';
const CLASSIFY_STORAGE_KEY = 'dailyfocus.classify.v1';
const VALID_THEMES = ['light', 'dark'];
const UNDO_DURATION_MS = 3000;
const MAX_SYNC_ATTEMPTS = 5; // 다른 기기와 저장이 겹쳤을 때 다시 합쳐서 시도하는 최대 횟수

const CATEGORIES = [
  { value: 'work', label: '업무', color: '#3B82F6' },
  { value: 'personal', label: '개인', color: '#10B981' },
  { value: 'study', label: '공부', color: '#F59E0B' },
];
const CATEGORY_ORDER = CATEGORIES.map((c) => c.value);

// 제목에 아래 키워드가 포함되면 해당 카테고리로 자동 분류를 제안한다.
// 여러 카테고리 키워드가 함께 있으면 일치한 키워드 글자 수 합이 큰 쪽, 같으면 CATEGORIES 순서(업무 우선)로 정한다.
// '아이'처럼 다른 단어 안에 흔히 섞이는 짧은 말('아이디어')은 오분류를 막기 위해 넣지 않는다.
const CATEGORY_KEYWORDS = {
  work: [
    // 일반 업무
    '회의', '보고서', '업무', '미팅', '프로젝트', '메일', '발표', '출근', '회사', '출장', '연수',
    // 결재·문서
    '상신', '결재', '기안', '품의', '공문', '발송', '회신', '협조', '접수', '제출', '마감', '계획서',
    '월간계획', '연간계획', '운영계획', '출력', '현수막', '메신저', '나이스', '에듀파인',
    // 학사·입시
    '신입생', '입학', '졸업', '합격자', '예비소집', '원서', '학사', '교무', '행정실', '시간표',
    '수업', '학부모', '교직원', '감독', '출제', '성적', '행사',
    // 예산·채용
    '예산', '지출', '정산', '견적', '물품', '계약', '공고', '모집', '채용', '면접', '강사',
  ],
  personal: [
    // 건강
    '운동', '헬스', '산책', '등산', '병원', '치과', '약국', '건강검진', '영양제',
    // 집안일·쇼핑
    '장보기', '마트', '쿠팡', '택배', '반품', '집안일', '청소', '빨래', '설거지', '분리수거',
    '세탁소', '이사', '수리', '미용실', '이발',
    // 가족·약속
    '가족', '부모님', '엄마', '아빠', '아내', '남편', '아들', '딸', '학원', '생일', '기념일',
    '선물', '약속', '친구', '모임', '여행', '휴가', '예약',
    // 생활 행정
    '보험', '공과금', '관리비', '카드값', '세금', '연말정산', '주민센터', '세차', '주유',
    '자동차', '차량', '개인',
  ],
  study: [
    // 주식·시장
    '주식', '투자', '종목', '매수', '매도', '손절', '익절', '분할매수', '배당', '차트', '시황',
    '증시', '코스피', '코스닥', '나스닥', '미장', '국장', 'S&P', '시가총액', '공시', '재무제표',
    '밸류에이션', '어닝', '실적발표', '컨센서스', '목표주가', '애널리스트',
    // 상품·계좌
    'ETF', '리츠', '채권', '펀드', '증권', '계좌', 'ISA', 'IRP', '연금저축', '포트폴리오',
    '리밸런싱', '비트코인', '코인', '달러', '환율',
    // 거시경제
    '금리', '연준', 'FOMC', 'CPI', '물가', '경제', '경기침체',
    // 일반 공부
    '공부', '강의', '독서', '자격증', '스터디',
  ],
};

// 분류설정 기본값과 신뢰도 임계값(%)의 허용 범위. 범위는 index.html 슬라이더의 min/max와 같아야 한다.
const DEFAULT_CLASSIFY_SETTINGS = { enabled: true, showSuggestion: true, threshold: 50 };
const CLASSIFY_THRESHOLD_MIN = 30;
const CLASSIFY_THRESHOLD_MAX = 100;

const VALID_CATEGORY_FILTERS = ['all', ...CATEGORY_ORDER];
const VALID_VIEW_FILTERS = ['all', 'today', 'important'];
const VIEW_FILTER_LABELS = { all: '모든 할 일', today: '오늘', important: '중요' };
const REPEAT_LABELS = { daily: '매일', weekdays: '평일마다', weekly: '매주', monthly: '매월' };
const VALID_STATUS_FILTERS = ['all', 'active', 'completed'];
const STATUS_FILTER_LABELS = { all: '전체', active: '미완료', completed: '완료' };
const REQUIRED_TODO_FIELDS = ['id', 'title', 'category', 'completed', 'createdAt', 'completedAt'];

// 버튼 아이콘(24x24 선 그림)의 path 데이터
const ICON_PATHS = {
  star: 'M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.6 9.7l5.8-.8z',
  calendar: 'M4 6.5h16V20H4zM4 10.5h16M8.5 3.5v4M15.5 3.5v4',
  edit: 'M4 20l1-4.5L16 4.5l3.5 3.5L8.5 19zM13.5 7l3.5 3.5',
  delete: 'M4.5 7h15M9.5 7V4h5v3M6.5 7l1 13h9l1-13M10.5 11v5.5M13.5 11v5.5',
  drag: 'M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01',
  repeat: 'M5 11V9a2.5 2.5 0 0 1 2.5-2.5H19M16 3.5l3 3-3 3M19 13v2a2.5 2.5 0 0 1-2.5 2.5H5M8 20.5l-3-3 3-3',
  moon: 'M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z',
  eye: 'M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6zM12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z',
  'eye-off': 'M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6zM12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM4.5 19.5l15-15',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4',
};

// ===== 전역 상태 =====
let state = {
  todos: [],
  filters: {
    category: 'all',
    status: 'all',
    view: 'all', // 'all' | 'today' | 'important'
  },
  searchQuery: '', // 제목 검색어. 새로고침하면 비워진다.
  schedulingId: null, // 날짜·반복 설정 창을 연 항목 id
  editingId: null, // 인라인 편집 중인 항목 id. 동시에 하나만 편집 가능하다.
  theme: 'light', // 'light' | 'dark'. 실제 초기값은 loadTheme()에서 저장된 값/시스템 설정으로 덮어써진다.
  classify: { ...DEFAULT_CLASSIFY_SETTINGS }, // 분류설정. 기기별 화면 설정이다.
  addForm: {
    isCategoryManual: false, // 사용자가 카테고리를 직접 골랐으면 자동 분류가 덮어쓰지 않는다.
    isImportant: false, // 다음에 추가할 항목의 중요 표시
    fallbackCategory: 'work', // 자동 분류되지 않을 때의 기본 카테고리
  },
  user: null, // 로그인한 사용자 { id, email }. null이면 로그인 화면을 보여준다.
};

// 삭제 취소(Undo) 대기 정보. 토스트가 떠 있는 동안만 값이 존재한다.
let pendingDelete = null;

// 방금 체크 토글된 항목 id. 체크 애니메이션을 이번 렌더링에서만 재생하기 위한 임시 표시.
let lastToggledId = null;

// 끌어서 순서를 바꾸는 동안의 임시 정보 { id, targetId, isAfter }. 놓는 순간에만 state에 반영한다.
let drag = null;

// 화면에 마지막으로 보여준 진행률(%). 숫자와 막대를 이전 값에서부터 움직이는 데만 쓴다.
let shownPercent = 0;
let shownCategoryPercents = {};

// 로그인 토큰. 화면 상태가 아니라 통신용 비밀값이라 state 밖에 둔다.
let session = null;

// 토큰 갱신이 동시에 여러 번 일어나지 않도록 진행 중인 갱신 Promise를 공유한다.
let refreshPromise = null;

// 클라우드 동기화를 순서대로 처리하기 위한 대기열. 동기화가 겹쳐 실행되는 일을 막는다.
let saveQueue = Promise.resolve();

// 마지막으로 클라우드와 일치했던 할 일 목록. 이 기기와 클라우드에서 각각 무엇이 바뀌었는지 가리는 기준이다.
// state.todos와 다르면 아직 올라가지 않은 변경이 있다는 뜻이다. 기기 캐시에도 함께 저장한다.
let syncedTodos = [];

// ===== id 생성 =====
// 생성시각 + 랜덤 4자리 문자열로 고유 id를 만든다.
function generateId() {
  const random = Math.random().toString(36).slice(2, 6);
  return `${Date.now()}-${random}`;
}

// ===== 카테고리 =====
// 카테고리 값(work/personal/study)에 해당하는 라벨·색상 정보를 반환한다.
function getCategoryInfo(value) {
  return CATEGORIES.find((c) => c.value === value) || CATEGORIES[0];
}

// 제목에 포함된 키워드를 기준으로 카테고리와 신뢰도(%)를 추정한다. 일치하는 키워드가 없으면 null을 반환한다.
// 신뢰도 = 1위 카테고리 점수 / 전체 카테고리 점수 합. 한 카테고리의 키워드만 있으면 100%다.
function detectCategoryByKeyword(title) {
  const lowerTitle = title.toLowerCase();
  let bestCategory = null;
  let bestScore = 0;
  let totalScore = 0;
  for (const category of CATEGORY_ORDER) {
    // 일치한 키워드의 글자 수 합을 점수로 쓴다. 긴(구체적인) 키워드가 이기도록 하기 위함이다.
    // 예: '실적발표'는 공부 '실적발표'(4)가 업무 '발표'(2)보다 높아 공부로 분류된다.
    const score = CATEGORY_KEYWORDS[category]
      .filter((keyword) => lowerTitle.includes(keyword.toLowerCase()))
      .reduce((sum, keyword) => sum + keyword.length, 0);
    totalScore += score;
    // 같은 점수면 앞선 카테고리를 유지하므로 동점일 때는 업무가 우선한다.
    if (score > bestScore) {
      bestCategory = category;
      bestScore = score;
    }
  }
  if (!bestCategory) return null;
  return { category: bestCategory, confidence: Math.round((bestScore / totalScore) * 100) };
}

// ===== 기기 캐시 (localStorage) =====
// 클라우드가 원본이고, localStorage는 빠른 첫 화면과 오프라인 대비용 사본이다.
// 다른 사람이 같은 기기에서 로그인해도 섞이지 않도록 userId를 함께 저장한다.
function readLocalCache() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && Array.isArray(parsed.todos) ? parsed : null;
  } catch (err) {
    console.error('기기에 저장된 데이터를 불러오지 못했습니다.', err);
    return null;
  }
}

// 현재 사용자의 캐시가 있으면 할 일과 동기화 기준을 복원한다. 없으면 빈 목록에서 시작한다.
// 기준이 없는 예전 형식의 캐시는 이미 동기화된 것으로 보고 클라우드 내용을 따른다.
function loadCachedTodos() {
  const cache = readLocalCache();
  const isMine = Boolean(cache && state.user && cache.userId === state.user.id);
  state.todos = isMine ? cache.todos : [];
  syncedTodos = isMine && Array.isArray(cache.syncedTodos) ? cache.syncedTodos : cloneTodos(state.todos);
}

// 로그인 기능 도입 이전에 이 기기에만 저장돼 있던 할 일(userId 없음)을 반환한다.
function readLegacyLocalTodos() {
  const cache = readLocalCache();
  if (!cache || cache.userId) return [];
  return validateImportedData({ version: STORAGE_VERSION, todos: cache.todos }) ? [] : cache.todos;
}

// 현재 데이터와 동기화 기준을 기기 캐시에 저장한다. 실패해도 클라우드 저장에는 영향이 없어 로그만 남긴다.
function writeLocalCache() {
  try {
    const cache = { version: STORAGE_VERSION, todos: state.todos, syncedTodos, userId: state.user.id };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cache));
  } catch (err) {
    console.error('기기 캐시에 저장하지 못했습니다.', err);
  }
}

// 로그아웃 시 이 기기에 남은 할 일 사본을 지운다.
function clearLocalCache() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (err) {
    console.error('기기 캐시를 지우지 못했습니다.', err);
  }
}

// ===== 변경 비교 / 병합 =====
// 원본과 연결이 끊긴 사본을 만든다.
function cloneTodos(todos) {
  return JSON.parse(JSON.stringify(todos));
}

// 두 할 일의 내용이 같은지 비교한다. DB(jsonb)가 필드 순서를 바꾸므로 필드별로 비교한다.
function isSameTodo(a, b) {
  if (!a || !b) return a === b;
  const fields = new Set([...Object.keys(a), ...Object.keys(b)]);
  return [...fields].every((field) => JSON.stringify(a[field]) === JSON.stringify(b[field]));
}

// 두 목록의 내용이 같은지 비교한다. 화면에서는 항상 정렬하므로 배열 순서는 무시한다.
function isSameTodos(listA, listB) {
  if (listA.length !== listB.length) return false;
  const mapB = new Map(listB.map((t) => [t.id, t]));
  return listA.every((t) => isSameTodo(t, mapB.get(t.id)));
}

// 아직 클라우드에 올라가지 않은 변경이 있는지 확인한다.
function hasUnsyncedChanges() {
  return !isSameTodos(state.todos, syncedTodos);
}

// 할 일 하나를 병합한다. 삭제된 쪽은 undefined로 받고, 삭제가 결과면 undefined를 반환한다.
// 한쪽만 바꿨으면 바꾼 쪽을, 한쪽은 삭제하고 한쪽은 수정했으면 수정한 쪽을 남긴다.
function mergeTodo(base, local, remote) {
  if (isSameTodo(local, base)) return remote;
  if (isSameTodo(remote, base)) return local;
  if (!local || !remote || !base) return local || remote;

  // 양쪽 모두 수정했으면 필드별로 합치고, 같은 필드를 바꿨으면 이 기기의 값을 쓴다.
  const merged = { ...remote };
  for (const field of Object.keys(local)) {
    if (JSON.stringify(local[field]) !== JSON.stringify(base[field])) merged[field] = local[field];
  }
  return merged;
}

// 마지막 동기화 이후 이 기기(local)와 클라우드(remote)에서 바뀐 내용을 항목별로 합친다.
function mergeTodos(base, local, remote) {
  const baseMap = new Map(base.map((t) => [t.id, t]));
  const localMap = new Map(local.map((t) => [t.id, t]));
  const remoteMap = new Map(remote.map((t) => [t.id, t]));
  const ids = new Set([...localMap.keys(), ...remoteMap.keys()]);
  return [...ids]
    .map((id) => mergeTodo(baseMap.get(id), localMap.get(id), remoteMap.get(id)))
    .filter(Boolean);
}

// ===== 저장 =====
// state → 기기 캐시 + 클라우드에 저장.
// 호출부는 await 없이 saveState()만 호출한다(fire-and-forget). 실패해도 이 함수 안에서 배너로 알린다.
function saveState() {
  if (!state.user) return Promise.resolve();
  writeLocalCache();
  return requestSync();
}

// 동기화를 대기열에 넣는다. 앞선 동기화가 끝난 뒤 실행된다.
function requestSync(legacyTodos = []) {
  saveQueue = saveQueue.then(() => runSync(legacyTodos));
  return saveQueue;
}

// 동기화를 한 번 실행하고 실패하면 배너로 알린다. 못 올린 변경은 기기 캐시에 남아 다음에 다시 시도된다.
async function runSync(legacyTodos) {
  if (!state.user) return;
  const userId = state.user.id;
  try {
    await syncWithCloud(userId, legacyTodos);
    if (isCurrentUser(userId)) hideStorageWarning();
  } catch (err) {
    console.error('클라우드와 동기화하지 못했습니다.', err);
    if (isCurrentUser(userId)) showStorageWarning(getSyncErrorMessage(err));
  }
}

// 동기화를 시작한 사용자가 지금도 로그인해 있는지 확인한다.
function isCurrentUser(userId) {
  return Boolean(state.user) && state.user.id === userId;
}

// 동기화 실패 상황에 맞는 안내 문구를 고른다.
function getSyncErrorMessage(err) {
  if (err.isInvalidRemote) {
    return '클라우드 데이터의 형식이 올바르지 않아 덮어쓰지 않고 멈췄습니다. 변경은 이 기기에만 저장됩니다.';
  }
  return hasUnsyncedChanges()
    ? '클라우드에 저장하지 못했습니다. 인터넷 연결을 확인해주세요. (이 기기에는 임시 저장됨)'
    : '클라우드에 연결하지 못해 이 기기에 저장된 사본을 보여주고 있습니다.';
}

// 클라우드를 읽고 → 이 기기의 변경과 합치고 → 달라졌으면 저장한다.
// 그사이 다른 기기가 먼저 저장했으면 처음부터 다시 합친다.
async function syncWithCloud(userId, legacyTodos) {
  for (let attempt = 0; attempt < MAX_SYNC_ATTEMPTS; attempt += 1) {
    const row = await fetchRemoteRow(userId);
    if (!isCurrentUser(userId)) return;

    applyRemoteRow(row, attempt === 0 ? legacyTodos : []);
    if (row && !hasUnsyncedChanges()) return;

    const todos = cloneTodos(state.todos);
    const isSaved = await writeRemoteRow(userId, { version: STORAGE_VERSION, todos }, row);
    if (!isCurrentUser(userId)) return;
    if (isSaved) {
      syncedTodos = todos;
      writeLocalCache();
      return;
    }
  }
  throw new Error('다른 기기와 저장이 계속 겹쳐 동기화하지 못했습니다.');
}

// 클라우드에서 읽은 내용을 state에 합치고 기준을 갱신한다. 행이 없으면(첫 로그인) 기존 데이터를 옮길지 묻는다.
function applyRemoteRow(row, legacyTodos) {
  if (row && validateTodoStructure(row.data)) {
    const error = new Error('클라우드 데이터 형식이 올바르지 않습니다.');
    error.isInvalidRemote = true;
    throw error;
  }

  const before = state.todos;
  if (row) {
    state.todos = cloneTodos(mergeTodos(syncedTodos, state.todos, row.data.todos));
    syncedTodos = row.data.todos;
  } else {
    state.todos = [...state.todos, ...askLegacyMigration(legacyTodos)];
    syncedTodos = [];
  }
  writeLocalCache();
  // 편집 중에는 입력하던 글자가 사라지지 않도록 다시 그리지 않는다. 편집이 끝날 때 render()가 호출된다.
  if (!state.editingId && !drag && !isSameTodos(before, state.todos)) render();
}

// localStorage → state.filters 복원. 값이 유효하지 않으면 기본값을 유지한다.
// 보기(오늘/중요)는 복원하지 않는다. 빈 보기로 시작하면 할 일이 모두 지워진 것처럼 보이기 때문이다.
function loadFilters() {
  try {
    const raw = localStorage.getItem(FILTERS_STORAGE_KEY);
    if (!raw) return;

    const parsed = JSON.parse(raw);
    if (parsed && VALID_CATEGORY_FILTERS.includes(parsed.category)) {
      state.filters.category = parsed.category;
    }
    if (parsed && VALID_STATUS_FILTERS.includes(parsed.status)) {
      state.filters.status = parsed.status;
    }
  } catch (err) {
    console.error('저장된 필터를 불러오지 못했습니다. 기본값으로 시작합니다.', err);
  }
}

// state.filters → localStorage 저장. 필터는 기기별 화면 설정이라 클라우드에 올리지 않는다.
function saveFilters() {
  try {
    localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(state.filters));
  } catch (err) {
    console.error('필터를 저장하지 못했습니다.', err);
  }
}

// 보기·필터·검색을 모두 풀어 전체 목록이 보이게 한다.
function resetFilters() {
  state.filters = { ...state.filters, view: 'all', category: 'all', status: 'all' };
  state.searchQuery = '';
  document.getElementById('search-input').value = '';
  saveFilters();
}

// ===== 분류설정 =====
// 임계값이 허용 범위 안의 숫자인지 검사한다.
function isValidThreshold(value) {
  return Number.isFinite(value) && value >= CLASSIFY_THRESHOLD_MIN && value <= CLASSIFY_THRESHOLD_MAX;
}

// localStorage → state.classify 복원. 유효하지 않은 값은 기본값을 유지한다.
function loadClassifySettings() {
  try {
    const parsed = JSON.parse(localStorage.getItem(CLASSIFY_STORAGE_KEY));
    if (!parsed) return;
    if (typeof parsed.enabled === 'boolean') state.classify.enabled = parsed.enabled;
    if (typeof parsed.showSuggestion === 'boolean') state.classify.showSuggestion = parsed.showSuggestion;
    if (isValidThreshold(parsed.threshold)) state.classify.threshold = parsed.threshold;
  } catch (err) {
    console.error('저장된 분류설정을 불러오지 못했습니다. 기본값으로 시작합니다.', err);
  }
}

// state.classify → localStorage 저장. 필터처럼 기기별 설정이라 클라우드에 올리지 않는다.
function saveClassifySettings() {
  try {
    localStorage.setItem(CLASSIFY_STORAGE_KEY, JSON.stringify(state.classify));
  } catch (err) {
    console.error('분류설정을 저장하지 못했습니다.', err);
  }
}

// 설정 일부를 바꾸고 저장한 뒤, 설정 창과 입력 중인 할 일에 바로 반영한다.
function updateClassifySettings(changes) {
  Object.assign(state.classify, changes);
  saveClassifySettings();
  renderClassifySettings();
  renderAddFormCategory();
}

// 설정 창의 입력 요소를 state.classify에 맞춘다.
function renderClassifySettings() {
  const { enabled, showSuggestion, threshold } = state.classify;
  const thresholdEl = document.getElementById('classify-threshold');
  document.getElementById('classify-enabled').checked = enabled;
  document.getElementById('classify-suggestion').checked = showSuggestion;
  thresholdEl.value = String(threshold);
  thresholdEl.disabled = !enabled; // 자동 분류를 끄면 임계값은 쓰이지 않는다.
  document.getElementById('classify-threshold-value').textContent = `${threshold}%`;
}

// 입력 중인 제목을 분류해 카테고리 선택과 제안 문구를 갱신한다. 직접 고른 카테고리는 건드리지 않는다.
function renderAddFormCategory() {
  const { isCategoryManual, fallbackCategory } = state.addForm;
  if (isCategoryManual) {
    renderCategorySuggestion(null, false);
    return;
  }

  const detected = detectCategoryByKeyword(document.getElementById('add-input').value);
  const isApplied =
    Boolean(detected) && state.classify.enabled && detected.confidence >= state.classify.threshold;
  // 자동 분류되지 않으면 기본값으로 되돌려, 직전 분류 결과가 다음 항목에 남지 않게 한다.
  document.getElementById('add-category').value = isApplied ? detected.category : fallbackCategory;
  renderCategorySuggestion(detected, isApplied);
}

// 입력창 아래 제안 문구를 그린다. 자동으로 적용되지 않은 제안에만 "적용" 버튼을 보여준다.
function renderCategorySuggestion(detected, isApplied) {
  const isVisible = Boolean(detected) && state.classify.showSuggestion;
  document.getElementById('category-suggestion').classList.toggle('hidden', !isVisible);
  if (!isVisible) return;

  const { label } = getCategoryInfo(detected.category);
  const prefix = isApplied ? '자동 분류' : '추천';
  document.getElementById('category-suggestion-text').textContent =
    `${prefix}: ${label} (신뢰도 ${detected.confidence}%)`;
  document.getElementById('category-suggestion-apply').classList.toggle('hidden', isApplied);
}

// 제안된 카테고리를 이번 항목에만 적용한다. 다음 항목의 기본 카테고리는 바꾸지 않는다.
function applyCategorySuggestion() {
  const inputEl = document.getElementById('add-input');
  const detected = detectCategoryByKeyword(inputEl.value);
  if (!detected) return;

  document.getElementById('add-category').value = detected.category;
  state.addForm.isCategoryManual = true;
  renderAddFormCategory();
  inputEl.focus();
}

// ===== 세션 (로그인 토큰) =====
// localStorage에 저장된 세션을 불러온다. 없거나 깨졌으면 null.
function loadSession() {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    return parsed && parsed.refreshToken && parsed.user ? parsed : null;
  } catch (err) {
    console.error('로그인 정보를 불러오지 못했습니다.', err);
    return null;
  }
}

// 세션을 메모리·localStorage·state.user에 함께 반영한다. null이면 로그아웃 상태가 된다.
function storeSession(newSession) {
  session = newSession;
  state.user = newSession ? newSession.user : null;
  try {
    if (newSession) {
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(newSession));
    } else {
      localStorage.removeItem(SESSION_STORAGE_KEY);
    }
  } catch (err) {
    console.error('로그인 정보를 저장하지 못했습니다.', err);
  }
}

// Supabase Auth 응답을 앱에서 쓰는 세션 형태로 바꾼다.
function toSession(data) {
  const nowSec = Math.floor(Date.now() / 1000);
  return {
    accessToken: data.access_token,
    refreshToken: data.refresh_token,
    expiresAt: data.expires_at || nowSec + data.expires_in,
    user: { id: data.user.id, email: data.user.email },
  };
}

// ===== Supabase Auth (REST) =====
// Supabase Auth 오류 응답을 사용자에게 보여줄 한국어 문장으로 바꾼다.
function translateAuthError(data) {
  const code = data.error_code || data.code || data.error;
  const messages = {
    invalid_credentials: '이메일 또는 비밀번호가 올바르지 않습니다.',
    invalid_grant: '이메일 또는 비밀번호가 올바르지 않습니다.',
    email_not_confirmed: '이메일 인증이 아직 안 됐습니다. 메일함의 인증 링크를 먼저 눌러주세요.',
    user_already_exists: '이미 가입된 이메일입니다. 로그인해주세요.',
    same_password: '지금 쓰는 비밀번호와 다른 비밀번호를 입력해주세요.',
    weak_password: '비밀번호는 6자 이상이어야 합니다.',
    signup_disabled: '현재 신규 가입이 막혀 있습니다. 관리자에게 문의하세요.',
    over_email_send_rate_limit: '이미 메일을 보냈습니다. 메일함(스팸함 포함)을 확인하거나 1분 뒤 다시 시도해주세요.',
    over_request_rate_limit: '요청이 너무 많습니다. 잠시 후 다시 시도해주세요.',
  };
  return messages[code] || data.msg || data.error_description || '요청을 처리하지 못했습니다.';
}

// Supabase Auth 엔드포인트에 요청(기본 POST)을 보내고, 실패하면 한국어 메시지로 예외를 던진다.
async function authRequest(path, body, accessToken, method = 'POST') {
  const headers = { apikey: SUPABASE_ANON_KEY, 'Content-Type': 'application/json' };
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;

  const res = await fetch(`${SUPABASE_URL}/auth/v1/${path}`, {
    method,
    headers,
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(translateAuthError(data));
    error.status = res.status;
    throw error;
  }
  return data;
}

// 이메일·비밀번호로 로그인한다.
async function signIn(email, password) {
  const data = await authRequest('token?grant_type=password', { email, password });
  storeSession(toSession(data));
}

// 인증 메일 링크를 누른 뒤 돌아올 주소(현재 앱 페이지)를 쿼리 문자열로 만든다.
// 지정하지 않으면 Supabase가 브라우저의 Referer(도메인만 남은 주소)로 보내 404가 난다.
// 파일로 직접 연 경우(file://)에는 지정하지 않고 Supabase의 Site URL을 따른다.
function buildRedirectQuery() {
  if (!window.location.protocol.startsWith('http')) return '';
  const appUrl = window.location.origin + window.location.pathname;
  return `?redirect_to=${encodeURIComponent(appUrl)}`;
}

// 회원가입한다. 이메일 인증이 꺼져 있으면 바로 로그인되어 true, 인증 메일을 보냈으면 false를 반환한다.
async function signUp(email, password) {
  const data = await authRequest(`signup${buildRedirectQuery()}`, { email, password });
  if (data.access_token) {
    storeSession(toSession(data));
    return true;
  }
  return false;
}

// 비밀번호 재설정 메일을 요청한다.
async function requestPasswordReset(email) {
  await authRequest(`recover${buildRedirectQuery()}`, { email });
}

// 로그인된 계정의 비밀번호를 바꾼다.
async function updatePassword(password) {
  const token = await getValidAccessToken();
  await authRequest('user', { password }, token, 'PUT');
}

// refresh token으로 새 access token을 받는다. 동시에 여러 번 불려도 실제 요청은 한 번만 보낸다.
function refreshSession() {
  if (!refreshPromise) {
    refreshPromise = authRequest('token?grant_type=refresh_token', { refresh_token: session.refreshToken })
      .then((data) => storeSession(toSession(data)))
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

// 만료가 임박했으면 갱신한 뒤 사용 가능한 access token을 반환한다.
async function getValidAccessToken() {
  const nowSec = Math.floor(Date.now() / 1000);
  if (session.expiresAt - TOKEN_REFRESH_MARGIN_SEC <= nowSec) {
    await refreshSession();
  }
  return session.accessToken;
}

// 메일 링크(가입 인증/비밀번호 재설정)로 돌아온 경우, 주소 # 뒤에 담긴 토큰으로 바로 로그인 처리한다.
// 처리했으면 링크 종류('signup', 'recovery' 등)를, 아니면 null을 반환한다.
async function consumeAuthRedirect() {
  const params = new URLSearchParams(window.location.hash.slice(1));
  const accessToken = params.get('access_token');
  const refreshToken = params.get('refresh_token');
  if (params.get('error_code')) {
    history.replaceState(null, '', window.location.pathname + window.location.search);
    showAuthMessage('메일 링크가 만료되었거나 이미 사용되었습니다. 메일을 다시 요청해주세요.', true);
    return null;
  }
  if (!accessToken || !refreshToken) return null;

  // 토큰이 주소창·방문 기록에 남지 않도록 # 부분을 지운다.
  history.replaceState(null, '', window.location.pathname + window.location.search);

  const res = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
    headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) return null;
  const user = await res.json();
  storeSession(
    toSession({
      access_token: accessToken,
      refresh_token: refreshToken,
      expires_in: Number(params.get('expires_in')) || 3600,
      expires_at: Number(params.get('expires_at')) || null,
      user,
    })
  );
  return params.get('type') || 'signup';
}

// ===== Supabase DB (REST) =====
// 로그인 토큰을 붙여 DB REST API를 호출한다. 401이면 토큰을 한 번 갱신해 재시도한다.
async function dbRequest(path, options = {}, isRetry = false) {
  let token;
  try {
    token = await getValidAccessToken();
  } catch (err) {
    // 서버가 토큰을 거절했을 때만 로그아웃한다. 인터넷 끊김이나 서버 장애면 로그인과 데이터를 유지한다.
    if ([400, 401, 403].includes(err.status)) handleSessionExpired();
    throw err;
  }

  const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...options,
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  if (res.status === 401 && !isRetry) {
    session.expiresAt = 0; // 강제로 갱신하도록 만료 처리
    return dbRequest(path, options, true);
  }
  if (!res.ok) {
    throw new Error(`DB 요청 실패 (${res.status})`);
  }
  return res;
}

// 내 할 일 문서(사용자당 1행)를 { data, updated_at }으로 가져온다. 아직 없으면 null.
async function fetchRemoteRow(userId) {
  const res = await dbRequest(`${TODO_TABLE}?select=data,updated_at&user_id=eq.${encodeURIComponent(userId)}`);
  const rows = await res.json();
  return rows.length > 0 ? rows[0] : null;
}

// 읽었던 행(prevRow)이 그대로일 때만 저장한다. 그사이 다른 기기가 저장했으면 덮어쓰지 않고 false를 반환한다.
async function writeRemoteRow(userId, data, prevRow) {
  const body = { user_id: userId, data, updated_at: new Date().toISOString() };
  const path = prevRow
    ? `${TODO_TABLE}?user_id=eq.${encodeURIComponent(userId)}&updated_at=eq.${encodeURIComponent(prevRow.updated_at)}&select=user_id`
    : `${TODO_TABLE}?on_conflict=user_id&select=user_id`;
  const res = await dbRequest(path, {
    method: prevRow ? 'PATCH' : 'POST',
    headers: { Prefer: prevRow ? 'return=representation' : 'resolution=ignore-duplicates,return=representation' },
    body: JSON.stringify(body),
  });
  const savedRows = await res.json(); // 실제로 저장된 행만 돌아온다. 비어 있으면 저장되지 않은 것이다.
  return savedRows.length > 0;
}

// ===== 로그인 이후 데이터 동기화 =====
// 로그인 직후/앱 시작 시 클라우드와 동기화한다. 캐시가 덮어써지기 전에 예전 데이터를 먼저 읽어둔다.
function loadFromCloud() {
  return requestSync(readLegacyLocalTodos());
}

// 로그인 기능 도입 전 이 기기에만 있던 할 일을 계정으로 옮길지 묻고, 옮길 목록을 반환한다.
function askLegacyMigration(legacyTodos) {
  if (legacyTodos.length === 0) return [];

  const confirmed = confirm(
    `이 기기에 저장돼 있던 할 일 ${legacyTodos.length}개를 내 계정으로 옮길까요?\n` +
      `(옮기면 다른 컴퓨터에서도 보입니다)`
  );
  return confirmed ? legacyTodos : [];
}

// 다른 기기에서 바뀐 내용을 가져오고, 못 올린 변경이 있으면 함께 올린다. 창으로 돌아올 때 호출된다.
function syncFromCloud() {
  if (state.user) requestSync();
}

// ===== 로그인 / 로그아웃 처리 =====
// 로그인 성공 직후: 화면을 앱으로 전환하고 클라우드 데이터를 불러온다.
async function startUserSession() {
  loadCachedTodos();
  renderAuthView();
  render();
  focusAddInput();
  await loadFromCloud();
}

// 로그아웃: 서버 세션을 끊고 이 기기의 토큰·데이터 사본을 지운 뒤 로그인 화면으로 돌아간다.
async function signOut() {
  await saveQueue; // 저장 중인 변경이 있으면 끝날 때까지 기다린다.
  if (hasUnsyncedChanges()) {
    const confirmed = confirm('아직 클라우드에 올라가지 않은 변경이 있습니다. 그래도 로그아웃할까요?');
    if (!confirmed) return;
  }

  if (session) {
    authRequest('logout', {}, session.accessToken).catch((err) => console.error('로그아웃 요청 실패', err));
  }
  clearLocalCache();
  resetToLoggedOut();
}

// 토큰 갱신에 실패한 경우(오래 접속하지 않았거나 다른 곳에서 로그아웃): 다시 로그인하게 한다.
function handleSessionExpired() {
  if (!state.user) return;
  // 못 올린 변경이 있으면 기기 사본을 남겨, 같은 계정으로 다시 로그인할 때 이어서 올린다.
  if (!hasUnsyncedChanges()) clearLocalCache();
  resetToLoggedOut();
  showAuthMessage('로그인이 만료되었습니다. 다시 로그인해주세요.', true);
}

// 메모리에 남은 사용자 데이터와 토큰을 지우고 로그인 화면을 보여준다. 기기 캐시는 호출부가 처리한다.
function resetToLoggedOut() {
  finalizePendingDelete();
  storeSession(null);
  state.todos = [];
  syncedTodos = [];
  state.editingId = null;
  hideStorageWarning();
  renderAuthView();
  render();
}

// ===== 로그인 화면 =====
// 로그인 여부에 따라 로그인 화면과 앱 화면 중 하나만 보여주고, 계정 표시줄을 갱신한다.
// innerHTML을 쓰지 않고 요소 생성 + textContent만 사용해 XSS를 차단한다.
function renderAuthView() {
  const isLoggedIn = Boolean(state.user);
  document.getElementById('auth-screen').classList.toggle('hidden', isLoggedIn);
  document.getElementById('app').classList.toggle('hidden', !isLoggedIn);

  const statusEl = document.getElementById('account-status');
  statusEl.textContent = '';
  if (!isLoggedIn) return;

  const textEl = document.createElement('span');
  textEl.textContent = `${state.user.email} · 모든 기기에서 동기화`;
  statusEl.appendChild(textEl);

  const logoutBtnEl = document.createElement('button');
  logoutBtnEl.type = 'button';
  logoutBtnEl.className = 'account-action-btn';
  logoutBtnEl.textContent = '로그아웃';
  logoutBtnEl.dataset.action = 'logout';
  statusEl.appendChild(logoutBtnEl);
}

// 로그인 화면 아래에 안내/오류 문구를 표시한다.
function showAuthMessage(message, isError) {
  const messageEl = document.getElementById('auth-message');
  messageEl.textContent = message;
  messageEl.classList.toggle('is-error', Boolean(isError));
  messageEl.classList.remove('hidden');
}

// 로그인 요청이 진행 중인 동안 버튼을 잠가 중복 클릭을 막는다.
function setAuthBusy(isBusy) {
  document.getElementById('auth-login-btn').disabled = isBusy;
  document.getElementById('auth-signup-btn').disabled = isBusy;
  document.getElementById('auth-reset-btn').disabled = isBusy;
}

// 이메일·비밀번호 입력값을 읽고 기본 형식을 검사한다. 문제가 있으면 null.
function readAuthInputs() {
  const email = document.getElementById('auth-email').value.trim();
  const password = document.getElementById('auth-password').value;
  if (!email || !password) {
    showAuthMessage('이메일과 비밀번호를 모두 입력해주세요.', true);
    return null;
  }
  if (password.length < 6) {
    showAuthMessage('비밀번호는 6자 이상이어야 합니다.', true);
    return null;
  }
  return { email, password };
}

// 로그인 버튼(폼 제출) 처리.
async function handleLogin() {
  hidePasswords();
  const inputs = readAuthInputs();
  if (!inputs) return;

  setAuthBusy(true);
  try {
    await signIn(inputs.email, inputs.password);
    document.getElementById('auth-password').value = '';
    document.getElementById('auth-message').classList.add('hidden');
    await startUserSession();
  } catch (err) {
    showAuthMessage(err.message || '로그인하지 못했습니다. 인터넷 연결을 확인해주세요.', true);
  } finally {
    setAuthBusy(false);
  }
}

// 회원가입 버튼 처리.
async function handleSignup() {
  hidePasswords();
  const inputs = readAuthInputs();
  if (!inputs) return;

  setAuthBusy(true);
  try {
    const loggedIn = await signUp(inputs.email, inputs.password);
    document.getElementById('auth-password').value = '';
    if (loggedIn) {
      document.getElementById('auth-message').classList.add('hidden');
      await startUserSession();
    } else {
      showAuthMessage('인증 메일을 보냈습니다. 메일의 링크를 누른 뒤 다시 로그인해주세요.', false);
    }
  } catch (err) {
    showAuthMessage(err.message || '가입하지 못했습니다. 인터넷 연결을 확인해주세요.', true);
  } finally {
    setAuthBusy(false);
  }
}

// "비밀번호를 잊으셨나요?" 처리. 가입 여부가 드러나지 않도록 결과 문구는 항상 같다.
async function handlePasswordResetRequest() {
  const emailEl = document.getElementById('auth-email');
  const email = emailEl.value.trim();
  if (!email || !emailEl.checkValidity()) {
    showAuthMessage('위에 가입한 이메일을 먼저 입력해주세요.', true);
    emailEl.focus();
    return;
  }

  setAuthBusy(true);
  try {
    await requestPasswordReset(email);
    showAuthMessage('가입된 이메일이면 재설정 메일이 도착합니다. 메일의 링크를 눌러 새 비밀번호를 정해주세요.', false);
  } catch (err) {
    showAuthMessage(err.status ? err.message : '메일을 요청하지 못했습니다. 인터넷 연결을 확인해주세요.', true);
  } finally {
    setAuthBusy(false);
  }
}

// 새 비밀번호 저장 처리. 성공하면 창을 닫고 알린다.
async function handlePasswordUpdate() {
  hidePasswords();
  const inputEl = document.getElementById('new-password');
  const messageEl = document.getElementById('password-message');
  const submitEl = document.getElementById('password-save-btn');
  submitEl.disabled = true;
  try {
    await updatePassword(inputEl.value);
    inputEl.value = '';
    document.getElementById('password-dialog').close();
    showNotice('비밀번호를 바꿨습니다.');
  } catch (err) {
    messageEl.textContent = err.status ? err.message : '비밀번호를 바꾸지 못했습니다. 인터넷 연결을 확인해주세요.';
    messageEl.classList.remove('hidden');
  } finally {
    submitEl.disabled = false;
  }
}

// 비밀번호 입력칸을 보이거나 가리고, 눈 버튼의 모양과 설명을 맞춘다.
function setPasswordVisible(btnEl, isVisible) {
  const label = isVisible ? '비밀번호 가리기' : '비밀번호 보기';
  btnEl.parentElement.querySelector('input').type = isVisible ? 'text' : 'password';
  btnEl.textContent = '';
  btnEl.appendChild(createIcon(isVisible ? 'eye-off' : 'eye'));
  btnEl.setAttribute('aria-label', label);
  btnEl.title = label;
  btnEl.setAttribute('aria-pressed', String(isVisible));
}

// 비밀번호를 모두 다시 가린다. 보이는 채로 화면에 남지 않도록 제출하거나 창을 닫을 때 호출한다.
function hidePasswords() {
  document.querySelectorAll('.password-toggle-btn').forEach((btnEl) => setPasswordVisible(btnEl, false));
}

// 눈 버튼을 누를 때마다 비밀번호 보기/가리기를 바꾼다.
function setupPasswordToggleEvents() {
  hidePasswords();
  document.addEventListener('click', (event) => {
    const btnEl = event.target.closest('.password-toggle-btn');
    if (btnEl) setPasswordVisible(btnEl, btnEl.getAttribute('aria-pressed') !== 'true');
  });
}

// 로그인 폼·회원가입·로그아웃 버튼과 창 복귀 시 동기화 이벤트를 연결한다.
function setupAuthEvents() {
  setupPasswordToggleEvents();
  document.getElementById('auth-form').addEventListener('submit', (event) => {
    event.preventDefault();
    handleLogin();
  });
  document.getElementById('auth-signup-btn').addEventListener('click', handleSignup);
  document.getElementById('auth-reset-btn').addEventListener('click', handlePasswordResetRequest);
  document.getElementById('password-form').addEventListener('submit', (event) => {
    event.preventDefault();
    handlePasswordUpdate();
  });
  document.getElementById('password-later-btn').addEventListener('click', () => {
    hidePasswords();
    document.getElementById('password-dialog').close();
  });

  document.getElementById('account-status').addEventListener('click', (event) => {
    const btnEl = event.target.closest('[data-action="logout"]');
    if (btnEl) signOut();
  });

  // 다른 기기에서 수정한 내용을 반영하기 위해, 이 창으로 돌아올 때마다 클라우드를 다시 확인한다.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    if (!state.editingId && !drag) render(); // 자정이 지났으면 '오늘' 표시를 새 날짜로 맞춘다.
    syncFromCloud();
  });
  // 인터넷이 다시 연결되면 못 올린 변경을 올린다.
  window.addEventListener('online', () => {
    syncFromCloud();
  });
}

// ===== 다크 모드 =====
// localStorage → state.theme 복원. 저장된 값이 없으면 시스템(OS) 다크 모드 설정을 따른다.
function loadTheme() {
  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY);
    if (raw && VALID_THEMES.includes(raw)) {
      state.theme = raw;
      return;
    }
  } catch (err) {
    console.error('저장된 테마를 불러오지 못했습니다. 시스템 설정을 따릅니다.', err);
  }

  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  state.theme = prefersDark ? 'dark' : 'light';
}

// state.theme → localStorage 저장. 실패해도 앱은 계속 동작하되 사용자에게 배너로 알린다.
function saveTheme() {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, state.theme);
    hideStorageWarning();
  } catch (err) {
    console.error('테마를 저장하지 못했습니다.', err);
    showStorageWarning('저장 공간이 가득 찼거나 접근할 수 없어 테마 설정이 저장되지 않았습니다.');
  }
}

// 현재 state.theme을 문서에 반영한다. 목록 전체를 다시 그리는 render()와는 무관한 전역 스타일이라 분리한다.
function applyTheme() {
  document.documentElement.dataset.theme = state.theme;

  const toggleBtnEl = document.getElementById('theme-toggle-btn');
  const isDark = state.theme === 'dark';
  toggleBtnEl.replaceChildren(createIcon(isDark ? 'sun' : 'moon'));
  toggleBtnEl.setAttribute('aria-label', isDark ? '라이트 모드로 전환' : '다크 모드로 전환');
  toggleBtnEl.setAttribute('aria-pressed', String(isDark));
}

// 라이트/다크 모드를 전환한다.
function toggleTheme() {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  saveTheme();
  // 지원하는 브라우저에서는 화면 전체가 서서히 바뀌고, 아니면 바로 바뀐다.
  if (document.startViewTransition && canAnimate()) document.startViewTransition(applyTheme);
  else applyTheme();
}

// ===== 저장 실패 안내 배너 =====
// 저장(클라우드/기기)이 실패할 때만 노출하고, 다음 저장이 성공하면 자동으로 숨긴다.
function showStorageWarning(message) {
  const warningEl = document.getElementById('storage-warning');
  warningEl.textContent = message;
  warningEl.classList.remove('hidden');
}

// 저장 경고 배너를 숨긴다.
function hideStorageWarning() {
  const warningEl = document.getElementById('storage-warning');
  warningEl.classList.add('hidden');
}

// ===== JSON 내보내기 =====
// Date 객체를 "YYYYMMDD" 형식 문자열로 바꾼다.
function formatDateYYYYMMDD(date) {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}${mm}${dd}`;
}

// 현재 할 일 데이터를 JSON 파일(todos-YYYYMMDD.json)로 다운로드한다.
function exportTodos() {
  const payload = { version: STORAGE_VERSION, todos: state.todos };
  const json = JSON.stringify(payload, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  const linkEl = document.createElement('a');
  linkEl.href = url;
  linkEl.download = `todos-${formatDateYYYYMMDD(new Date())}.json`;
  document.body.appendChild(linkEl);
  linkEl.click();
  document.body.removeChild(linkEl);

  // 다운로드가 시작된 뒤(현재 호출 스택이 끝난 뒤) 안전하게 해제한다.
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

// ===== JSON 가져오기 =====
// 목록 구조가 올바르면 null을, 문제가 있으면 사용자에게 보여줄 에러 메시지를 반환한다.
// 카테고리 값은 검사하지 않는다. 클라우드에 모르는 카테고리가 섞여 있어도 목록을 버리지 않기 위함이다.
function validateTodoStructure(parsed) {
  if (!parsed || typeof parsed !== 'object') {
    return '데이터 형식이 올바르지 않습니다.';
  }
  if (typeof parsed.version !== 'number') {
    return 'version 필드가 없거나 올바르지 않습니다.';
  }
  if (!Array.isArray(parsed.todos)) {
    return 'todos가 배열이 아닙니다.';
  }
  for (const todo of parsed.todos) {
    if (!todo || typeof todo !== 'object') {
      return '할 일 항목의 형식이 올바르지 않습니다.';
    }
    for (const field of REQUIRED_TODO_FIELDS) {
      if (!(field in todo)) {
        return `할 일 항목에 "${field}" 필드가 없습니다.`;
      }
    }
  }
  return null;
}

// 가져오기 파일을 검사한다. 구조와 함께 카테고리 값까지 확인한다.
function validateImportedData(parsed) {
  const structureError = validateTodoStructure(parsed);
  if (structureError) return structureError;

  const unknown = parsed.todos.find((todo) => !CATEGORY_ORDER.includes(todo.category));
  return unknown ? `알 수 없는 카테고리 값입니다: ${unknown.category}` : null;
}

// 검증과 사용자 확인을 통과한 뒤에만 기존 데이터를 교체한다.
function importTodos(parsed) {
  const currentCount = state.todos.length;
  const newCount = parsed.todos.length;
  const confirmed = confirm(
    `기존 데이터 ${currentCount}개가 삭제되고 ${newCount}개로 대체됩니다. 진행할까요?`
  );
  if (!confirmed) return;

  finalizePendingDelete();
  state.todos = parsed.todos;
  state.editingId = null;
  resetFilters(); // 가져온 할 일이 필터에 가려지지 않게 한다.
  saveState();
  render();
}

// 파일을 읽어 JSON 파싱 → 스키마 검증 → 가져오기 순으로 처리한다.
function handleImportFile(file) {
  const reader = new FileReader();

  reader.onload = () => {
    let parsed;
    try {
      parsed = JSON.parse(reader.result);
    } catch (err) {
      console.error('가져오기 파일의 JSON 파싱에 실패했습니다.', err);
      alert('올바른 JSON 파일이 아닙니다. 가져오기를 취소합니다.');
      return;
    }

    const validationError = validateImportedData(parsed);
    if (validationError) {
      alert(`가져오기 실패: ${validationError}`);
      return;
    }

    importTodos(parsed);
  };

  reader.onerror = () => {
    console.error('파일을 읽는 중 오류가 발생했습니다.', reader.error);
    alert('파일을 읽는 중 오류가 발생했습니다.');
  };

  reader.readAsText(file);
}

// ===== 날짜 =====
// Date를 'YYYY-MM-DD'(이 기기의 현지 날짜)로 바꾼다. 이 형식은 문자열 비교로 앞뒤를 가릴 수 있다.
function toDateKey(date) {
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${String(date.getFullYear()).padStart(4, '0')}-${mm}-${dd}`;
}

// 'YYYY-MM-DD'를 현지 시각 자정의 Date로 바꾼다.
function parseDateKey(key) {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day);
}

// 오늘에서 며칠 뒤의 날짜 키를 구한다.
function getDateKeyFromToday(days) {
  const now = new Date();
  return toDateKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() + days));
}

// 할 일의 마감일을 반환한다. 없거나(예전 데이터) 형식이 잘못됐으면 null.
function getDue(todo) {
  return typeof todo.due === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(todo.due) ? todo.due : null;
}

// 마감일을 '오늘', '내일', '3일 지남', '1월 3일 (토)'처럼 읽기 쉬운 문구로 바꾼다.
function formatDue(due, isCompleted) {
  const date = parseDateKey(due);
  const diffDays = Math.round((date - parseDateKey(getDateKeyFromToday(0))) / 86400000);
  if (diffDays === 0) return '오늘';
  if (diffDays === 1) return '내일';
  if (diffDays < 0 && !isCompleted) return `${-diffDays}일 지남`;

  const isThisYear = date.getFullYear() === new Date().getFullYear();
  const weekday = date.toLocaleDateString('ko-KR', { weekday: 'short' });
  const label = `${date.getMonth() + 1}월 ${date.getDate()}일 (${weekday})`;
  return isThisYear ? label : `${date.getFullYear()}년 ${label}`;
}

// 아직 끝내지 않았고 마감이 내일 이후인 항목인지 확인한다.
function isUpcoming(todo) {
  const due = getDue(todo);
  return !todo.completed && due !== null && due > getDateKeyFromToday(0);
}

// '오늘' 보기 대상인지 확인한다. 오늘까지 마감(지난 것 포함)인 일과 오늘 완료한 일이 해당한다.
function isTodayTodo(todo) {
  const today = getDateKeyFromToday(0);
  if (todo.completed) return Boolean(todo.completedAt) && toDateKey(new Date(todo.completedAt)) === today;
  const due = getDue(todo);
  return due !== null && due <= today;
}

// ===== 반복 =====
// 반복 주기만큼 한 번 뒤의 날짜를 구한다. 매월은 원래 날짜(repeatDay)를 지키되 짧은 달은 말일로 맞춘다.
function stepRepeatDate(date, repeat, repeatDay) {
  const year = date.getFullYear();
  const month = date.getMonth();
  if (repeat === 'monthly') {
    const lastDay = new Date(year, month + 2, 0).getDate();
    return new Date(year, month + 1, Math.min(repeatDay || date.getDate(), lastDay));
  }
  const next = new Date(year, month, date.getDate() + (repeat === 'weekly' ? 7 : 1));
  const isWeekend = next.getDay() === 0 || next.getDay() === 6;
  return repeat === 'weekdays' && isWeekend ? stepRepeatDate(next, repeat, repeatDay) : next;
}

// 다음 마감일을 구한다. 밀린 반복은 건너뛰고 오늘 이후의 첫 날짜로 잡는다.
function getNextDue(todo) {
  const today = getDateKeyFromToday(0);
  let date = parseDateKey(getDue(todo));
  do {
    date = stepRepeatDate(date, todo.repeat, todo.repeatDay);
  } while (toDateKey(date) <= today);
  return toDateKey(date);
}

// 반복 할 일을 완료하면 다음 차례를 만든다.
// id를 날짜로 정해, 두 기기에서 같은 항목을 완료해도 다음 차례가 두 개 생기지 않게 한다.
function createNextRepeat(todo) {
  if (!REPEAT_LABELS[todo.repeat] || !getDue(todo)) return;

  const due = getNextDue(todo);
  const id = `${String(todo.id).split('~')[0]}~${due}`;
  todo.nextId = id;
  if (state.todos.some((t) => t.id === id)) return;
  state.todos.unshift({
    ...todo,
    id,
    due,
    completed: false,
    createdAt: Date.now(),
    completedAt: null,
    order: getOrderKey(todo),
    nextId: null,
  });
}

// 완료를 취소하면 그때 만들어 둔 다음 차례(아직 완료 전)를 함께 거둔다.
function removeNextRepeat(todo) {
  if (!todo.nextId) return;
  state.todos = state.todos.filter((t) => t.id !== todo.nextId || t.completed);
  todo.nextId = null;
}

// ===== 할 일 추가 =====
// 새 할 일을 생성해 배열 맨 앞에 추가한다.
function addTodo(title, category, { due = null, important = false } = {}) {
  const todo = {
    id: generateId(),
    title,
    category,
    completed: false,
    createdAt: Date.now(),
    completedAt: null,
    due,
    important,
  };
  state.todos.unshift(todo);
  saveState();
  render();
}

// 완료 여부를 반전시키고 completedAt을 기록/해제한다.
function toggleTodo(id) {
  const todo = state.todos.find((t) => t.id === id);
  if (!todo) return;

  todo.completed = !todo.completed;
  todo.completedAt = todo.completed ? Date.now() : null;
  if (todo.completed) createNextRepeat(todo);
  else removeNextRepeat(todo);
  lastToggledId = id;
  saveState();
  render();
}

// ===== 카테고리 순환 변경 =====
// work → personal → study → work 순으로 배지를 클릭할 때마다 다음 카테고리로 바뀐다.
function cycleCategory(id) {
  const todo = state.todos.find((t) => t.id === id);
  if (!todo) return;

  const currentIndex = CATEGORY_ORDER.indexOf(todo.category);
  const nextIndex = (currentIndex + 1) % CATEGORY_ORDER.length;
  todo.category = CATEGORY_ORDER[nextIndex];
  saveState();
  render();
}

// ===== 중요 표시 / 날짜·반복 =====
// 중요 표시를 켜고 끈다.
function toggleImportant(id) {
  const todo = state.todos.find((t) => t.id === id);
  if (!todo) return;

  todo.important = !todo.important;
  saveState();
  render();
}

// 마감일과 반복을 저장한다. 반복만 고르고 날짜를 비우면 오늘부터 시작한다.
function setSchedule(id, due, repeat) {
  const todo = state.todos.find((t) => t.id === id);
  if (!todo) return;

  const isRepeating = Boolean(REPEAT_LABELS[repeat]);
  todo.due = due || (isRepeating ? getDateKeyFromToday(0) : null);
  todo.repeat = isRepeating ? repeat : null;
  todo.repeatDay = repeat === 'monthly' ? parseDateKey(todo.due).getDate() : null;
  saveState();
  render();
}

// ===== 순서 변경 =====
// 정렬 기준값. 값이 클수록 위에 온다. 직접 옮긴 적이 없으면 생성 시각을 쓴다.
function getOrderKey(todo) {
  return typeof todo.order === 'number' ? todo.order : todo.createdAt;
}

// 미완료 항목을 다른 항목(targetId)의 바로 위나 아래로 옮긴다.
function moveTodo(id, targetId, isAfter) {
  const todo = state.todos.find((t) => t.id === id);
  const others = sortTodos(state.todos.filter((t) => !t.completed && t.id !== id));
  const targetIndex = others.findIndex((t) => t.id === targetId);
  if (!todo || targetIndex === -1) return;

  const insertIndex = targetIndex + (isAfter ? 1 : 0);
  others.splice(insertIndex, 0, todo);
  todo.order = getOrderBetween(others[insertIndex - 1], others[insertIndex + 1]);
  if (todo.order === null) renumberOrder(others);
  saveState();
  render();
}

// 위아래 항목 사이에 들어갈 기준값을 구한다. 사이에 남은 간격이 없으면 null.
function getOrderBetween(upper, lower) {
  if (!upper) return Math.max(Date.now(), getOrderKey(lower) + 1);
  if (!lower) return getOrderKey(upper) - 1000;
  const middle = (getOrderKey(upper) + getOrderKey(lower)) / 2;
  return middle < getOrderKey(upper) && middle > getOrderKey(lower) ? middle : null;
}

// 간격이 바닥났을 때 현재 순서대로 기준값을 넉넉하게 다시 매긴다.
function renumberOrder(todos) {
  const top = Date.now();
  todos.forEach((todo, index) => {
    todo.order = top - index * 1000;
  });
}

// 화면에 보이는 미완료 목록에서 한 칸 위(-1)나 아래(1)로 옮긴다. 키보드 조작용이다.
function moveTodoByStep(id, step) {
  const visible = sortTodos(getFilteredTodos()).filter((t) => !t.completed);
  const target = visible[visible.findIndex((t) => t.id === id) + step];
  if (target) moveTodo(id, target.id, step > 0);
}

// ===== 인라인 수정 =====
// 한 번에 하나의 항목만 편집 모드에 들어갈 수 있다.
function startEditing(id) {
  const todo = state.todos.find((t) => t.id === id);
  if (!todo) return;

  state.editingId = id;
  render();
}

// 저장 없이 편집을 취소하고 원래 값으로 되돌린다.
function cancelEditing() {
  state.editingId = null;
  render();
}

// 편집 내용을 저장한다. 빈 값이면 원래 제목을 그대로 유지한다.
function commitEdit(id, rawTitle) {
  const todo = state.todos.find((t) => t.id === id);
  if (todo) {
    const trimmed = rawTitle.trim();
    if (trimmed.length > 0) {
      todo.title = trimmed;
    }
  }

  state.editingId = null;
  saveState();
  render();
}

// ===== 삭제 (Undo 지원) =====
// 클릭 즉시 배열에서 제거하고, 3초짜리 실행 취소 토스트를 띄운다.
function deleteTodo(id) {
  const index = state.todos.findIndex((t) => t.id === id);
  if (index === -1) return;

  // 이전 삭제가 아직 대기 중이었다면 이번 삭제로 확정(취소 불가)한다.
  finalizePendingDelete();

  const [removedTodo] = state.todos.splice(index, 1);
  saveState();
  render();
  showUndoToast(removedTodo, index);
}

// 완료된 항목 전체 삭제. 되돌릴 필요가 적은 일괄 작업이라 confirm()으로 확인만 받는다.
function clearCompletedTodos() {
  const hasCompleted = state.todos.some((t) => t.completed);
  if (!hasCompleted) return;

  const confirmed = confirm('완료된 항목을 모두 삭제할까요?');
  if (!confirmed) return;

  finalizePendingDelete();
  state.todos = state.todos.filter((t) => !t.completed);
  saveState();
  render();
}

// 대기 중인 Undo를 취소하고 삭제를 확정한다. (이미 배열에서는 제거된 상태)
function finalizePendingDelete() {
  if (!pendingDelete) return;
  clearTimeout(pendingDelete.timeoutId);
  pendingDelete = null;
  hideToast();
}

// 대기 중인 Undo를 실행해 삭제된 항목을 원래 위치에 복원한다.
function undoDelete() {
  if (!pendingDelete) return;

  clearTimeout(pendingDelete.timeoutId);
  state.todos.splice(pendingDelete.index, 0, pendingDelete.todo);
  pendingDelete = null;

  saveState();
  render();
  hideToast();
}

// ===== 필터링 / 정렬 / 진행률 계산 =====
// 보기·카테고리·상태 필터와 검색어를 교집합(AND)으로 적용한다.
function getFilteredTodos() {
  const { status } = state.filters;
  return getTodosInScope().filter((todo) => status === 'all' || (status === 'completed') === todo.completed);
}

// 완료 상태를 뺀 나머지 조건(보기·카테고리·검색)에 맞는 항목을 반환한다.
function getTodosInScope() {
  const query = state.searchQuery.trim().toLowerCase();
  return state.todos.filter((todo) => {
    const matchesCategory =
      state.filters.category === 'all' || todo.category === state.filters.category;
    const matchesQuery = todo.title.toLowerCase().includes(query);
    return matchesCategory && matchesQuery && matchesView(todo, state.filters.view);
  });
}

// 항목이 선택한 보기(모든 할 일/오늘/중요)에 해당하는지 확인한다.
function matchesView(todo, view) {
  if (view === 'today') return isTodayTodo(todo);
  if (view === 'important') return Boolean(todo.important);
  return true;
}

// 원본 배열(state.todos)은 생성 순서를 유지하고, 화면에 보여줄 때만 정렬한다.
function sortTodos(todos) {
  return [...todos].sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    return getOrderKey(b) - getOrderKey(a) || String(b.id).localeCompare(String(a.id));
  });
}

// 완료/전체 개수와 백분율(0으로 나누기 방지 포함)을 계산한다.
// 내일 이후로 예정된 일은 아직 할 때가 아니므로 뺀다. (반복 할 일의 다음 차례 때문에 100%가 안 되는 것도 막는다)
function calcProgress(todos) {
  const total = todos.filter((t) => !isUpcoming(t)).length;
  const done = todos.filter((t) => t.completed).length;
  const percent = total === 0 ? 0 : Math.floor((done / total) * 100);
  return { total, done, percent };
}

// 카테고리 필터 탭에 표시할 개수. 항상 전체 데이터 기준(현재 필터와 무관)이다.
function getCategoryCounts() {
  const counts = { all: state.todos.length };
  for (const cat of CATEGORIES) {
    counts[cat.value] = state.todos.filter((t) => t.category === cat.value).length;
  }
  return counts;
}

// 카테고리별 진행률(완료/전체/백분율). 필터와 무관하게 항상 전체 데이터 기준으로 계산한다.
function calcCategoryBreakdown() {
  return CATEGORIES.map((cat) => {
    const todosInCategory = state.todos.filter((t) => t.category === cat.value);
    return { ...cat, ...calcProgress(todosInCategory) };
  });
}

// ===== 렌더링 =====
// 전체 진행률은 필터와 무관하게 항상 state.todos(전체 데이터) 기준으로 계산한다.
function renderProgress() {
  const { total, done, percent } = calcProgress(state.todos);

  const barEl = document.getElementById('progress-bar');
  const fillEl = document.getElementById('progress-fill');
  const textEl = document.getElementById('progress-text');
  const celebrateEl = document.getElementById('progress-celebrate');

  fillEl.style.strokeDashoffset = String(100 - percent); // 원 둘레를 100으로 본다(pathLength)
  barEl.setAttribute('aria-valuenow', String(percent));
  if (percent === 100 && shownPercent < 100 && lastToggledId) playCelebration(barEl);
  animatePercent(document.getElementById('progress-percent'), shownPercent, percent);
  shownPercent = percent;
  textEl.textContent = `완료 ${done} / 전체 ${total}`;
  document.getElementById('progress-note').textContent = getProgressNote();
  celebrateEl.classList.toggle('hidden', !(total > 0 && percent === 100));

  renderCategoryProgress();
}

// 진행률 아래에 오늘 남은 일·지난 일·예정된 일의 개수를 한 줄로 요약한다. 0개인 것은 뺀다.
function getProgressNote() {
  const today = getDateKeyFromToday(0);
  const activeDues = state.todos.filter((t) => !t.completed && getDue(t)).map(getDue);
  return [
    ['오늘', activeDues.filter((due) => due === today).length],
    ['지남', activeDues.filter((due) => due < today).length],
    ['예정', activeDues.filter((due) => due > today).length],
  ]
    .filter(([, count]) => count > 0)
    .map(([label, count]) => `${label} ${count}`)
    .join(' · ');
}

// 카테고리별 진행률을 가로 막대 차트 형태(라벨·개수·퍼센트 + 막대)로 그린다.
// innerHTML을 쓰지 않고 요소 생성 + textContent만 사용해 XSS를 차단한다.
function renderCategoryProgress() {
  const listEl = document.getElementById('category-progress-list');
  listEl.textContent = '';

  for (const cat of calcCategoryBreakdown()) {
    const itemEl = document.createElement('div');
    itemEl.className = 'category-progress-item';

    const rowEl = document.createElement('div');
    rowEl.className = 'category-progress-row';

    const dotEl = document.createElement('span');
    dotEl.className = 'category-progress-dot';
    dotEl.style.backgroundColor = cat.color;
    rowEl.appendChild(dotEl);

    const labelEl = document.createElement('span');
    labelEl.className = 'category-progress-label';
    labelEl.textContent = cat.label;
    rowEl.appendChild(labelEl);

    const countEl = document.createElement('span');
    countEl.className = 'category-progress-count';
    countEl.textContent = `${cat.done}/${cat.total}`;
    rowEl.appendChild(countEl);

    const percentEl = document.createElement('span');
    percentEl.className = 'category-progress-percent';
    percentEl.textContent = `${cat.percent}%`;
    rowEl.appendChild(percentEl);

    itemEl.appendChild(rowEl);

    const barEl = document.createElement('div');
    barEl.className = 'category-progress-bar';
    barEl.setAttribute('role', 'progressbar');
    barEl.setAttribute('aria-label', `${cat.label} 진행률`);
    barEl.setAttribute('aria-valuemin', '0');
    barEl.setAttribute('aria-valuemax', '100');
    barEl.setAttribute('aria-valuenow', String(cat.percent));

    const barFillEl = document.createElement('div');
    barFillEl.className = 'category-progress-fill';
    barFillEl.style.width = `${cat.percent}%`;
    barFillEl.style.backgroundColor = cat.color;
    barEl.appendChild(barFillEl);
    const fromPercent = shownCategoryPercents[cat.value] || 0;
    if (fromPercent !== cat.percent) {
      playAnimation(barFillEl, [{ width: `${fromPercent}%` }, { width: `${cat.percent}%` }], 400);
    }
    shownCategoryPercents[cat.value] = cat.percent;

    itemEl.appendChild(barEl);
    listEl.appendChild(itemEl);
  }
}

// 상태 필터 탭에 표시할 개수. 카테고리 필터와 무관하게 항상 전체 데이터 기준이다.
function getStatusCounts() {
  const todos = getTodosInScope();
  const done = todos.filter((t) => t.completed).length;
  return { all: todos.length, active: todos.length - done, completed: done };
}

// 보기 탭에 표시할 개수. 아직 남은 일만 센다.
function getViewCounts() {
  const active = state.todos.filter((t) => !t.completed);
  return Object.fromEntries(
    VALID_VIEW_FILTERS.map((view) => [view, active.filter((t) => matchesView(t, view)).length])
  );
}

// 필터 버튼 내부(카테고리 점 · 라벨 · 개수 배지)를 DOM으로 조립한다.
// innerHTML을 쓰지 않고 요소 생성 + textContent만 사용해 XSS를 차단한다.
function renderFilterBtnContent(btnEl, label, count, dotColor) {
  btnEl.textContent = '';

  if (dotColor) {
    const dotEl = document.createElement('span');
    dotEl.className = 'filter-btn-dot';
    dotEl.style.backgroundColor = dotColor;
    btnEl.appendChild(dotEl);
  }

  const labelEl = document.createElement('span');
  labelEl.className = 'filter-btn-label';
  labelEl.textContent = label;
  btnEl.appendChild(labelEl);

  const countEl = document.createElement('span');
  countEl.className = 'filter-btn-count';
  countEl.textContent = String(count);
  btnEl.appendChild(countEl);
}

// 필터 탭의 활성 상태와 카테고리별 개수를 갱신한다. (탭 자체는 고정 마크업이라 재생성하지 않는다)
function renderFilters() {
  const counts = getCategoryCounts();
  const statusCounts = getStatusCounts();

  const viewCounts = getViewCounts();
  for (const btnEl of document.querySelectorAll('#view-filters .filter-btn')) {
    const value = btnEl.dataset.value;
    renderFilterBtnContent(btnEl, VIEW_FILTER_LABELS[value], viewCounts[value], null);
    setFilterBtnState(btnEl, state.filters.view === value, viewCounts[value]);
  }

  const categoryGroupEl = document.getElementById('category-filters');
  for (const btnEl of categoryGroupEl.querySelectorAll('.filter-btn')) {
    const value = btnEl.dataset.value;
    const label = value === 'all' ? '전체' : getCategoryInfo(value).label;
    const dotColor = value === 'all' ? null : getCategoryInfo(value).color;
    renderFilterBtnContent(btnEl, label, counts[value], dotColor);
    setFilterBtnState(btnEl, state.filters.category === value, counts[value]);
  }

  const statusGroupEl = document.getElementById('status-filters');
  for (const btnEl of statusGroupEl.querySelectorAll('.filter-btn')) {
    const value = btnEl.dataset.value;
    renderFilterBtnContent(btnEl, STATUS_FILTER_LABELS[value], statusCounts[value], null);
    setFilterBtnState(btnEl, state.filters.status === value, statusCounts[value]);
  }
}

// 필터 버튼의 선택 여부와 빈 상태를 표시한다.
function setFilterBtnState(btnEl, isActive, count) {
  btnEl.classList.toggle('active', isActive);
  btnEl.classList.toggle('is-empty', count === 0);
  btnEl.setAttribute('aria-pressed', String(isActive));
}

// ===== 아이콘 / 버튼 만들기 =====
// ICON_PATHS에 있는 선 아이콘을 SVG 요소로 만든다.
function createIcon(name) {
  const svgEl = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svgEl.setAttribute('viewBox', '0 0 24 24');
  svgEl.setAttribute('class', `icon icon-${name}`);
  svgEl.setAttribute('aria-hidden', 'true');
  const pathEl = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  pathEl.setAttribute('d', ICON_PATHS[name]);
  svgEl.appendChild(pathEl);
  return svgEl;
}

// 할 일 항목 안에서 쓰는 아이콘 버튼을 만든다. 클릭은 목록의 이벤트 위임이 처리한다.
function createItemBtn(todo, action, iconName, label) {
  const btnEl = document.createElement('button');
  btnEl.type = 'button';
  btnEl.className = `item-btn ${action}-btn`;
  btnEl.dataset.action = action;
  btnEl.dataset.id = todo.id;
  btnEl.title = label;
  btnEl.setAttribute('aria-label', label);
  btnEl.appendChild(createIcon(iconName));
  return btnEl;
}

// 제목 아래 정보 줄(카테고리 배지 · 마감일 · 반복)을 만든다.
function renderTodoMeta(todo) {
  const metaEl = document.createElement('div');
  metaEl.className = 'todo-meta';

  const categoryInfo = getCategoryInfo(todo.category);
  const badgeEl = document.createElement('button');
  badgeEl.type = 'button';
  badgeEl.className = 'category-badge';
  badgeEl.textContent = categoryInfo.label;
  badgeEl.style.setProperty('--category-color', categoryInfo.color);
  badgeEl.dataset.action = 'cycle-category';
  badgeEl.dataset.id = todo.id;
  badgeEl.setAttribute('aria-label', `카테고리: ${categoryInfo.label} (클릭하여 변경)`);
  metaEl.appendChild(badgeEl);

  const due = getDue(todo);
  if (due) {
    const today = getDateKeyFromToday(0);
    const dueEl = document.createElement('span');
    dueEl.className = 'todo-due';
    dueEl.classList.toggle('is-today', !todo.completed && due === today);
    dueEl.classList.toggle('is-overdue', !todo.completed && due < today);
    dueEl.append(createIcon('calendar'), formatDue(due, todo.completed));
    metaEl.appendChild(dueEl);
  }
  if (REPEAT_LABELS[todo.repeat]) {
    const repeatEl = document.createElement('span');
    repeatEl.className = 'todo-repeat';
    repeatEl.append(createIcon('repeat'), REPEAT_LABELS[todo.repeat]);
    metaEl.appendChild(repeatEl);
  }
  return metaEl;
}

// 항목 오른쪽 버튼 묶음(중요/날짜/수정/삭제/순서)을 만든다. 순서 버튼은 미완료 항목에만 있다.
function renderTodoActions(todo) {
  const actionsEl = document.createElement('div');
  actionsEl.className = 'todo-actions';

  const starEl = createItemBtn(todo, 'important', 'star', '중요 표시');
  starEl.classList.toggle('is-on', Boolean(todo.important));
  starEl.setAttribute('aria-pressed', String(Boolean(todo.important)));
  actionsEl.append(
    starEl,
    createItemBtn(todo, 'schedule', 'calendar', '날짜·반복 설정'),
    createItemBtn(todo, 'edit', 'edit', '수정'),
    createItemBtn(todo, 'delete', 'delete', '삭제')
  );
  if (!todo.completed) {
    actionsEl.appendChild(createItemBtn(todo, 'drag', 'drag', '순서 변경 (끌거나 위·아래 화살표 키)'));
  }
  return actionsEl;
}

// 할 일 한 항목의 DOM 요소(체크박스 / 제목·수정입력 + 정보 줄 / 버튼 묶음)를 만든다.
function renderTodoItem(todo) {
  const itemEl = document.createElement('li');
  itemEl.className = 'todo-item';
  itemEl.classList.toggle('is-completed', todo.completed);
  itemEl.dataset.id = todo.id;

  // 체크박스 자체는 작게 유지하되, label로 감싸 터치 타겟을 44x44로 확보한다.
  const checkboxWrapEl = document.createElement('label');
  checkboxWrapEl.className = 'todo-checkbox-wrap';
  if (todo.id === lastToggledId) {
    checkboxWrapEl.classList.add('just-toggled'); // 방금 토글된 항목만 체크 애니메이션 재생
  }

  const checkboxEl = document.createElement('input');
  checkboxEl.type = 'checkbox';
  checkboxEl.className = 'todo-checkbox';
  checkboxEl.checked = todo.completed;
  checkboxEl.dataset.action = 'toggle';
  checkboxEl.dataset.id = todo.id;
  checkboxEl.setAttribute('aria-label', '완료 체크');
  checkboxWrapEl.appendChild(checkboxEl);

  const isEditing = todo.id === state.editingId;
  let titleAreaEl;

  if (isEditing) {
    itemEl.classList.add('is-editing');
    titleAreaEl = document.createElement('textarea');
    titleAreaEl.rows = 1;
    titleAreaEl.className = 'title-input todo-edit-input';
    titleAreaEl.enterKeyHint = 'done';
    titleAreaEl.setAttribute('aria-label', '할 일 제목 수정');
    titleAreaEl.value = todo.title;
    titleAreaEl.maxLength = 200;
    titleAreaEl.dataset.id = todo.id;
  } else {
    titleAreaEl = document.createElement('span');
    titleAreaEl.className = todo.completed ? 'todo-title completed' : 'todo-title';
    titleAreaEl.textContent = todo.title;
  }

  const bodyEl = document.createElement('div');
  bodyEl.className = 'todo-body';
  bodyEl.append(titleAreaEl, renderTodoMeta(todo));

  itemEl.append(checkboxWrapEl, bodyEl, renderTodoActions(todo));
  return itemEl;
}

// 목록이 비었을 때(또는 필터 결과가 없을 때) 안내 문구 한 줄을 추가한다.
function renderEmptyMessage(listEl, message) {
  const emptyEl = document.createElement('li');
  emptyEl.className = 'empty-message';
  emptyEl.textContent = message;
  listEl.appendChild(emptyEl);
  return emptyEl;
}

// 할 일은 있지만 조건에 가려졌을 때, 지워진 것이 아님을 알리고 전체를 볼 수 있는 버튼을 보여준다.
function renderFilteredOutMessage(listEl) {
  const { view } = state.filters;
  const target = view === 'all' ? '조건에' : `'${VIEW_FILTER_LABELS[view]}' 보기에`;
  const emptyEl = renderEmptyMessage(listEl, `${target} 맞는 할 일이 없습니다.`);

  const btnEl = document.createElement('button');
  btnEl.type = 'button';
  btnEl.className = 'btn show-all-btn';
  btnEl.dataset.action = 'show-all';
  btnEl.textContent = `전체 할 일 ${state.todos.length}개 보기`;
  emptyEl.appendChild(btnEl);
}

// 목록 영역(getFilteredTodos()의 결과) 전체를 매번 통째로 다시 그린다.
function renderList() {
  const listEl = document.getElementById('todo-list');
  listEl.textContent = '';

  if (state.todos.length === 0) {
    renderEmptyMessage(listEl, '할 일이 없습니다. 새로운 할 일을 추가해보세요.');
    return;
  }

  const visibleTodos = sortTodos(getFilteredTodos());

  if (visibleTodos.length === 0) {
    renderFilteredOutMessage(listEl);
    return;
  }

  for (const todo of visibleTodos) {
    listEl.appendChild(renderTodoItem(todo));
  }

  if (state.editingId) {
    const editInputEl = listEl.querySelector('.todo-edit-input');
    if (editInputEl) {
      fitTitleInput(editInputEl);
      editInputEl.focus();
      // 바로 이어 쓸 수 있게 커서를 글 끝에 둔다. 전체 선택은 실수로 글이 통째로 지워지기 쉽다.
      editInputEl.setSelectionRange(editInputEl.value.length, editInputEl.value.length);
    }
  }
}

// ===== 움직임 효과 =====
// 효과는 다시 그린 뒤 위에 얹는 장식이다. 실행되지 않아도 화면 내용은 항상 최종 상태다.
// 기기에서 '동작 줄이기'를 켰거나 화면이 보이지 않으면 실행하지 않는다.
function canAnimate() {
  return !document.hidden && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

// 요소에 짧은 움직임을 한 번 재생한다. 재생하지 않으면 null을 반환한다.
function playAnimation(el, keyframes, duration) {
  if (!canAnimate()) return null;
  return el.animate(keyframes, { duration, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
}

// 다시 그리기 전 각 항목의 세로 위치를 기억한다.
function captureItemPositions() {
  const itemEls = document.querySelectorAll('#todo-list .todo-item');
  return new Map([...itemEls].map((el) => [el.dataset.id, el.getBoundingClientRect().top]));
}

// 자리가 바뀐 항목은 이전 위치에서 미끄러져 오고, 새로 나타난 항목은 부드럽게 떠오르게 한다.
function animateListChange(previousTops) {
  for (const el of document.querySelectorAll('#todo-list .todo-item')) {
    const previousTop = previousTops.get(el.dataset.id);
    if (previousTop === undefined) {
      playAnimation(el, [{ opacity: 0, transform: 'translateY(-8px)' }, { opacity: 1, transform: 'none' }], 280);
      continue;
    }
    const distance = previousTop - el.getBoundingClientRect().top;
    if (Math.abs(distance) > 1) {
      playAnimation(el, [{ transform: `translateY(${distance}px)` }, { transform: 'none' }], 360);
    }
  }
}

// 진행률 숫자를 이전 값에서 새 값까지 세어 올린다(또는 내린다).
function animatePercent(el, from, to) {
  el.dataset.target = String(to);
  if (from === to || !canAnimate()) {
    el.textContent = `${to}%`;
    return;
  }
  const startedAt = performance.now();
  const step = (now) => {
    if (el.dataset.target !== String(to)) return; // 그사이 값이 또 바뀌었으면 새 움직임에 맡긴다.
    const progress = Math.min(Math.max((now - startedAt) / 400, 0), 1);
    el.textContent = `${Math.round(from + (to - from) * progress)}%`;
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// 모든 할 일을 끝냈을 때 진행률 원에서 작은 조각이 퍼져 나가게 한다.
function playCelebration(originEl) {
  if (!canAnimate()) return;
  const rect = originEl.getBoundingClientRect();
  const colors = ['#dfc48c', ...CATEGORIES.map((c) => c.color)];
  const count = 28;
  for (let i = 0; i < count; i += 1) {
    const pieceEl = document.createElement('span');
    pieceEl.className = 'celebrate-piece';
    pieceEl.style.left = `${rect.left + rect.width / 2}px`;
    pieceEl.style.top = `${rect.top + rect.height / 2}px`;
    pieceEl.style.backgroundColor = colors[i % colors.length];
    document.body.appendChild(pieceEl);

    const angle = (i / count) * Math.PI * 2;
    const distance = 70 + Math.random() * 90;
    const x = Math.cos(angle) * distance;
    const y = Math.sin(angle) * distance;
    playAnimation(
      pieceEl,
      [
        { transform: 'translate(-50%, -50%) scale(1)', opacity: 1 },
        { transform: `translate(${x}px, ${y + 30}px) rotate(${angle * 200}deg) scale(0.3)`, opacity: 0 },
      ],
      1100
    ).onfinish = () => pieceEl.remove();
  }
}

// 목록을 다시 그리기 전, 키보드 포커스가 있던 항목과 버튼을 기억한다.
function captureListFocus() {
  const activeEl = document.activeElement;
  const itemEl = activeEl && activeEl.closest('#todo-list .todo-item');
  if (!itemEl) return null;
  const index = [...itemEl.parentElement.children].indexOf(itemEl);
  return { id: itemEl.dataset.id, action: activeEl.dataset.action || 'edit', index };
}

// 다시 그린 목록에서 포커스를 되돌린다.
// 체크·삭제로 항목이 옮겨지거나 사라졌으면 같은 자리의 항목으로 가서 이어서 처리할 수 있게 한다.
function restoreListFocus(focus) {
  if (!focus || state.editingId) return;
  const itemEls = [...document.querySelectorAll('#todo-list .todo-item')];
  const sameEl = focus.id === lastToggledId ? null : itemEls.find((el) => el.dataset.id === focus.id);
  const itemEl = sameEl || itemEls[Math.min(focus.index, itemEls.length - 1)];
  const targetEl = itemEl && itemEl.querySelector(`[data-action="${focus.action}"]`);
  if (targetEl) targetEl.focus({ preventScroll: true });
}

// 헤더에 오늘 날짜를 표시한다.
function renderTodayLabel() {
  document.getElementById('today-label').textContent = new Date().toLocaleDateString('ko-KR', {
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  });
}

// 진행률·필터·목록을 이 순서로 전부 다시 그리는 유일한 렌더링 진입점이다.
function render() {
  const focus = captureListFocus();
  const previousTops = captureItemPositions();
  renderTodayLabel();
  renderProgress();
  renderFilters();
  renderList();
  restoreListFocus(focus);
  animateListChange(previousTops);
  lastToggledId = null; // 체크 애니메이션은 한 번만 재생되도록 매 렌더 후 초기화한다.
}

// ===== 삭제 취소 토스트 =====
// 삭제된 항목을 3초 동안 복원 가능한 상태로 표시하며 토스트를 띄운다.
function showUndoToast(todo, index) {
  const timeoutId = setTimeout(() => {
    pendingDelete = null;
    hideToast();
  }, UNDO_DURATION_MS);

  pendingDelete = { todo, index, timeoutId };

  const toastEl = document.getElementById('toast');
  const messageEl = document.getElementById('toast-message');
  messageEl.textContent = '삭제되었습니다.';
  document.getElementById('toast-undo-btn').classList.remove('hidden');
  toastEl.classList.remove('hidden');
}

// 실행 취소 없이 짧은 안내만 토스트로 보여준다. 삭제 취소를 기다리는 중이면 방해하지 않는다.
function showNotice(message) {
  if (pendingDelete) return;
  document.getElementById('toast-message').textContent = message;
  document.getElementById('toast-undo-btn').classList.add('hidden');
  document.getElementById('toast').classList.remove('hidden');
  setTimeout(() => {
    if (!pendingDelete) hideToast();
  }, UNDO_DURATION_MS);
}

// 삭제 취소 토스트를 숨긴다.
function hideToast() {
  const toastEl = document.getElementById('toast');
  toastEl.classList.add('hidden');
}

// ===== 입력 유효성 검사 =====
// 공백만 있거나 비어있지 않고, 200자 이하인지 검사한다.
function isValidTitle(title) {
  return title.trim().length > 0 && title.length <= 200;
}

// 잘못된 입력 시 입력창에 시각적 피드백(테두리 색 변화 + 흔들림)을 준다.
function showInputError(inputEl) {
  inputEl.classList.add('input-error');
  setTimeout(() => {
    inputEl.classList.remove('input-error');
  }, 300);
}

// ===== 이벤트 등록 =====
// 앱을 열면 바로 입력할 수 있게 한다. 터치 기기에서는 키보드가 화면을 가리므로 하지 않는다.
function focusAddInput() {
  if (!state.user || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  document.getElementById('add-input').focus();
}

// 추가 폼의 중요 버튼을 state에 맞춘다.
function renderAddFormImportant() {
  const btnEl = document.getElementById('add-important');
  btnEl.classList.toggle('is-on', state.addForm.isImportant);
  btnEl.setAttribute('aria-pressed', String(state.addForm.isImportant));
}

// 추가 폼에서 고른 날짜·중요 값을 읽는다.
// '오늘'이나 '중요' 보기에서 추가한 일이 바로 화면에서 사라지지 않도록 그 보기에 맞는 값을 채운다.
function readAddFormOptions() {
  const { view } = state.filters;
  const due = document.getElementById('add-due').value || (view === 'today' ? getDateKeyFromToday(0) : null);
  return { due, important: state.addForm.isImportant || view === 'important' };
}

// 제목 입력칸의 높이를 내용에 맞춰, 긴 제목도 가려지지 않고 모두 보이게 한다.
function fitTitleInput(inputEl) {
  inputEl.style.height = 'auto';
  const borderHeight = inputEl.offsetHeight - inputEl.clientHeight;
  inputEl.style.height = `${inputEl.scrollHeight + borderHeight}px`;
}

// 제목은 한 줄 글이므로 붙여넣기 등으로 들어온 줄바꿈을 공백으로 바꾼다.
function removeLineBreaks(inputEl) {
  if (!/[\r\n]/.test(inputEl.value)) return;
  const cursor = inputEl.selectionStart;
  inputEl.value = inputEl.value.replace(/[\r\n]/g, ' ');
  inputEl.setSelectionRange(cursor, cursor);
}

// 추가·수정 입력칸의 공통 동작(높이 맞춤, Enter 처리)을 문서에 한 번만 연결한다.
function setupTitleInputEvents() {
  document.addEventListener('input', (event) => {
    if (!event.target.matches('.title-input')) return;
    removeLineBreaks(event.target);
    fitTitleInput(event.target);
  });

  // Enter는 줄바꿈 대신 저장이다. keydown과 달리 한글 조합이 끝난 뒤 한 번만 발생하고 휴대폰 키보드에서도 동작한다.
  document.addEventListener('beforeinput', (event) => {
    const isEnter = ['insertLineBreak', 'insertParagraph'].includes(event.inputType);
    if (!isEnter || !event.target.matches('.title-input')) return;
    event.preventDefault();
    if (event.target.id === 'add-input') {
      document.getElementById('add-form').requestSubmit();
    } else {
      commitEdit(event.target.dataset.id, event.target.value);
    }
  });

  window.addEventListener('resize', () => {
    document.querySelectorAll('.title-input').forEach(fitTitleInput);
  });
}

// 추가 폼 제출(Enter 또는 버튼 클릭)을 처리한다.
function setupAddFormEvents() {
  const formEl = document.getElementById('add-form');
  const inputEl = document.getElementById('add-input');
  const categorySelectEl = document.getElementById('add-category');

  // 사용자가 카테고리를 직접 바꾸면, 자동 분류가 그 선택을 덮어쓰지 않도록 막는다.
  // 직접 고른 카테고리는 키워드가 없을 때의 기본값이 되어 같은 카테고리 연속 입력에 쓰인다.
  categorySelectEl.addEventListener('change', () => {
    state.addForm.isCategoryManual = true;
    state.addForm.fallbackCategory = categorySelectEl.value;
    renderAddFormCategory();
  });

  const importantBtnEl = document.getElementById('add-important');
  importantBtnEl.appendChild(createIcon('star'));
  importantBtnEl.addEventListener('click', () => {
    state.addForm.isImportant = !state.addForm.isImportant;
    renderAddFormImportant();
  });

  inputEl.addEventListener('input', renderAddFormCategory);
  document.getElementById('category-suggestion-apply').addEventListener('click', applyCategorySuggestion);

  formEl.addEventListener('submit', (event) => {
    event.preventDefault();

    const title = inputEl.value;
    if (!isValidTitle(title)) {
      showInputError(inputEl);
      return;
    }

    addTodo(title.trim(), categorySelectEl.value || 'work', readAddFormOptions());
    document.getElementById('add-due').value = '';
    state.addForm.isImportant = false;
    renderAddFormImportant();
    inputEl.value = '';
    fitTitleInput(inputEl);
    inputEl.focus();
    state.addForm.isCategoryManual = false; // 다음 입력을 위해 자동 분류를 다시 활성화한다.
    renderAddFormCategory();
  });
}

// 목록 컨테이너 하나에만 리스너를 걸고, data-action/data-id로 분기하는 이벤트 위임.
function setupListEvents() {
  const listEl = document.getElementById('todo-list');

  listEl.addEventListener('click', (event) => {
    const targetEl = event.target.closest('[data-action]');
    if (!targetEl) return;

    const { action, id } = targetEl.dataset;
    if (action === 'toggle') {
      toggleTodo(id);
    } else if (action === 'delete') {
      deleteTodo(id);
    } else if (action === 'cycle-category') {
      cycleCategory(id);
    } else if (action === 'edit') {
      startEditing(id);
    } else if (action === 'important') {
      toggleImportant(id);
    } else if (action === 'schedule') {
      openScheduleDialog(id);
    } else if (action === 'show-all') {
      resetFilters();
      render();
    }
  });

  // 제목을 더블클릭하면 편집 모드로 진입한다.
  listEl.addEventListener('dblclick', (event) => {
    const titleEl = event.target.closest('.todo-title');
    if (!titleEl) return;

    const itemEl = titleEl.closest('.todo-item');
    startEditing(itemEl.dataset.id);
  });

  // 순서 버튼에 포커스를 두고 위·아래 화살표 키를 누르면 한 칸씩 옮긴다.
  listEl.addEventListener('keydown', (event) => {
    const handleEl = event.target.closest('[data-action="drag"]');
    if (!handleEl || !['ArrowUp', 'ArrowDown'].includes(event.key)) return;
    event.preventDefault();
    moveTodoByStep(handleEl.dataset.id, event.key === 'ArrowUp' ? -1 : 1);
  });

  // 편집 중 Esc → 취소. Enter 저장은 setupTitleInputEvents()가 처리한다.
  listEl.addEventListener('keydown', (event) => {
    const inputEl = event.target.closest('.todo-edit-input');
    if (!inputEl) return;

    if (event.key === 'Escape') {
      event.preventDefault();
      cancelEditing();
    }
  });

  // 편집 중 다른 곳을 클릭(blur)하면 자동 저장한다.
  // editingId가 이미 바뀌었다면(Enter/Esc로 이미 처리됨) 중복 저장을 건너뛴다.
  listEl.addEventListener('focusout', (event) => {
    const inputEl = event.target.closest('.todo-edit-input');
    if (!inputEl) return;
    if (state.editingId !== inputEl.dataset.id) return;

    commitEdit(inputEl.dataset.id, inputEl.value);
  });
}

// 순서 버튼을 마우스나 손가락으로 끌어 옮기는 이벤트를 목록 컨테이너에 연결한다.
function setupDragEvents() {
  const listEl = document.getElementById('todo-list');

  listEl.addEventListener('pointerdown', (event) => {
    const handleEl = event.target.closest('[data-action="drag"]');
    if (!handleEl || event.button !== 0) return;
    drag = { id: handleEl.dataset.id, targetId: null, isAfter: false };
    listEl.setPointerCapture(event.pointerId);
    handleEl.closest('.todo-item').classList.add('is-dragging');
  });
  listEl.addEventListener('pointermove', (event) => {
    if (drag) updateDragTarget(event.clientX, event.clientY);
  });
  listEl.addEventListener('pointerup', finishDrag);
  listEl.addEventListener('pointercancel', () => {
    if (drag) drag.targetId = null;
    finishDrag();
  });
}

// 포인터 아래의 항목을 찾아 놓일 위치를 선으로 표시한다. 화면 끝에 닿으면 스크롤한다.
// 끄는 중의 표시는 데이터가 아니라 임시 효과라 클래스만 바꾸고, 놓을 때 전체를 다시 그린다.
function updateDragTarget(x, y) {
  const edge = 60;
  if (y < edge) window.scrollBy(0, -12);
  else if (y > window.innerHeight - edge) window.scrollBy(0, 12);

  const hoveredEl = document.elementFromPoint(x, y);
  const itemEl = hoveredEl && hoveredEl.closest('#todo-list .todo-item:not(.is-completed)');
  if (!itemEl) return;

  clearDropMarks();
  if (itemEl.dataset.id === drag.id) {
    drag.targetId = null;
    return;
  }
  const rect = itemEl.getBoundingClientRect();
  drag.targetId = itemEl.dataset.id;
  drag.isAfter = y > rect.top + rect.height / 2;
  itemEl.classList.add(drag.isAfter ? 'drop-after' : 'drop-before');
}

// 놓일 위치 표시를 지운다.
function clearDropMarks() {
  for (const el of document.querySelectorAll('.drop-before, .drop-after')) {
    el.classList.remove('drop-before', 'drop-after');
  }
}

// 끌기를 마치고 순서를 반영한다. 옮길 곳이 없으면 원래대로 다시 그린다.
function finishDrag() {
  if (!drag) return;
  const { id, targetId, isAfter } = drag;
  drag = null;
  if (targetId) moveTodo(id, targetId, isAfter);
  else render();
}

// ===== 날짜·반복 설정 창 =====
// 선택한 항목의 현재 값을 채워 설정 창을 연다.
function openScheduleDialog(id) {
  const todo = state.todos.find((t) => t.id === id);
  if (!todo) return;

  state.schedulingId = id;
  document.getElementById('schedule-title').textContent = todo.title;
  document.getElementById('schedule-due').value = getDue(todo) || '';
  document.getElementById('schedule-repeat').value = REPEAT_LABELS[todo.repeat] ? todo.repeat : '';
  document.getElementById('schedule-dialog').showModal();
}

// 설정 창의 빠른 날짜 버튼·저장·취소 이벤트를 연결한다.
function setupScheduleEvents() {
  const dialogEl = document.getElementById('schedule-dialog');
  const dueEl = document.getElementById('schedule-due');
  const repeatEl = document.getElementById('schedule-repeat');

  document.getElementById('schedule-quick').addEventListener('click', (event) => {
    const btnEl = event.target.closest('[data-days]');
    if (!btnEl) return;
    const isClear = btnEl.dataset.days === '';
    dueEl.value = isClear ? '' : getDateKeyFromToday(Number(btnEl.dataset.days));
    if (isClear) repeatEl.value = ''; // 날짜가 없으면 반복할 기준도 없다.
  });
  document.getElementById('schedule-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const id = state.schedulingId;
    dialogEl.close();
    setSchedule(id, dueEl.value, repeatEl.value);
  });
  document.getElementById('schedule-cancel-btn').addEventListener('click', () => dialogEl.close());
}

// 검색창에 입력할 때마다 목록을 거른다.
function setupSearchEvents() {
  document.getElementById('search-input').addEventListener('input', (event) => {
    state.searchQuery = event.target.value;
    render();
  });
}

// 필터 그룹 전체에 리스너 하나만 걸고, data-filter-type/data-value로 분기하는 이벤트 위임.
function setupFilterEvents() {
  document.getElementById('app').addEventListener('click', (event) => {
    const btnEl = event.target.closest('.filter-btn');
    if (!btnEl) return;

    const groupEl = btnEl.closest('[data-filter-type]');
    const filterType = groupEl.dataset.filterType;
    state.filters[filterType] = btnEl.dataset.value;
    saveFilters();
    render();
  });
}

// 내보내기/가져오기 버튼과 숨겨진 파일 입력의 이벤트를 연결한다.
function setupImportExportEvents() {
  document.getElementById('export-btn').addEventListener('click', exportTodos);

  const importBtnEl = document.getElementById('import-btn');
  const importFileInputEl = document.getElementById('import-file-input');

  importBtnEl.addEventListener('click', () => {
    // 같은 파일을 연속으로 선택해도 change 이벤트가 발생하도록 매번 값을 비운다.
    importFileInputEl.value = '';
    importFileInputEl.click();
  });

  importFileInputEl.addEventListener('change', (event) => {
    const file = event.target.files[0];
    if (!file) return;
    handleImportFile(file);
  });
}

// "완료된 항목 삭제" 버튼에 리스너를 등록한다.
function setupClearCompletedEvents() {
  const clearBtnEl = document.getElementById('clear-completed-btn');
  clearBtnEl.addEventListener('click', clearCompletedTodos);
}

// 토스트의 "실행 취소" 버튼에 리스너를 등록한다.
function setupToastEvents() {
  const undoBtnEl = document.getElementById('toast-undo-btn');
  undoBtnEl.addEventListener('click', undoDelete);
}

// 다크 모드 토글 버튼에 리스너를 등록한다.
function setupThemeEvents() {
  document.getElementById('theme-toggle-btn').addEventListener('click', toggleTheme);
}

// 분류설정 창의 열기/닫기와 설정 변경 이벤트를 연결한다. Esc로 닫기는 dialog가 기본 지원한다.
function setupClassifySettingsEvents() {
  const dialogEl = document.getElementById('classify-dialog');
  document.getElementById('classify-settings-btn').addEventListener('click', () => {
    renderClassifySettings();
    dialogEl.showModal();
  });
  document.getElementById('classify-close-btn').addEventListener('click', () => dialogEl.close());
  document.getElementById('classify-reset-btn').addEventListener('click', () => {
    updateClassifySettings(DEFAULT_CLASSIFY_SETTINGS);
  });

  document.getElementById('classify-enabled').addEventListener('change', (event) => {
    updateClassifySettings({ enabled: event.target.checked });
  });
  document.getElementById('classify-suggestion').addEventListener('change', (event) => {
    updateClassifySettings({ showSuggestion: event.target.checked });
  });
  document.getElementById('classify-threshold').addEventListener('input', (event) => {
    updateClassifySettings({ threshold: Number(event.target.value) });
  });
}

// 위에서 정의한 모든 이벤트 등록 함수를 한 번씩 호출한다.
function setupEvents() {
  setupTitleInputEvents();
  setupAddFormEvents();
  setupListEvents();
  setupDragEvents();
  setupScheduleEvents();
  setupSearchEvents();
  setupClearCompletedEvents();
  setupToastEvents();
  setupFilterEvents();
  setupImportExportEvents();
  setupThemeEvents();
  setupClassifySettingsEvents();
  setupAuthEvents();
}

// ===== 초기화 =====
// 필터·분류설정·테마를 복원하고 이벤트를 등록한 뒤, 로그인 상태에 맞는 화면을 보여준다.
function init() {
  loadFilters();
  loadClassifySettings();
  loadTheme();
  applyTheme();
  setupEvents();

  if (!SUPABASE_CONFIGURED) {
    renderAuthView();
    showAuthMessage('app.js 맨 위의 SUPABASE_URL과 SUPABASE_ANON_KEY를 먼저 입력해야 합니다.', true);
    setAuthBusy(true);
    return;
  }

  // 저장된 로그인 정보가 있으면 기기 캐시로 먼저 그린 뒤 클라우드 데이터로 갱신한다.
  storeSession(loadSession());
  loadCachedTodos();
  renderAuthView();
  render();
  focusAddInput();
  restoreSession(); // 네트워크 작업이라 await 없이 fire-and-forget으로 실행한다.
}

// 이메일 인증 링크로 돌아왔는지 확인하고, 로그인 상태면 클라우드 데이터를 불러온다.
async function restoreSession() {
  try {
    const linkType = await consumeAuthRedirect();
    if (linkType) {
      if (linkType === 'recovery') document.getElementById('password-dialog').showModal();
      await startUserSession();
      return;
    }
  } catch (err) {
    console.error('인증 링크 처리에 실패했습니다.', err);
  }
  if (state.user) await loadFromCloud();
}

init();
