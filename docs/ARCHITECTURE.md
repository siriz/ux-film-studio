# 구조

`index.html` 한 파일. `<style>` → `<body>` 골격 → `<script>` 순서이며 스크립트는 아래 블록으로 나뉩니다.

## 화면

두 개의 뷰를 `VIEW`("home" | "work")로 전환합니다.

- **home** — `renderHome()`. `HOMEP`로 두 페이지를 전환합니다. 저장된 프로젝트가 없으면 `"intro"`, 있으면 `"projects"`로 시작
  - `"intro"` — 작동 방식 다이어그램(`howSection()`)과 "시작하기" 버튼
  - `"projects"` — 이어서 작업 버튼, 새 프로젝트(빈/예시), 기존 프로젝트 목록(열기·복제·삭제), 가져오기(파일/붙여넣기), "작동 방식 보기" 링크
  - `howSection()` — "UX Film Studio ⇄ 쓰던 AI 툴" 두 상자와, 단계별로 무엇이 만들어지는지 보여주는 타임라인(`howAI`·`howOut` 문자열 + `steps`). 단계 이름이나 산출물이 바뀌면 이 두 배열을 같이 고칩니다
- **work** — `renderWork()`. 헤더(홈, 프로젝트 이름, 저장 상태, JSON 내보내기, 언어) → 6단계 스텝 바(진행 배지 `stepMeta`) → 본문(`STEP_FN[step]()`) + 이전/다음 → 오른쪽 출력 패널

스텝 바 아래의 **진행 순서 가이드**(`#guide`)는 `renderGuide(secs)`가 그립니다. `STEP_FLOW[step]`에 단계마다
3개의 할 일(`at` 대상, `ai` 여부, 라벨)과 한 줄 메모가 있고, 같은 번호 배지(`.num`)를 대상 섹션의 제목과
오른쪽 프롬프트 패널에 붙입니다. `at`은 `STEP_FN`이 돌려준 섹션 배열의 인덱스, `"out"`(프롬프트 패널), 또는 `"#id"`.
단계 화면의 섹션 순서를 바꾸면 `STEP_FLOW`의 `at`도 같이 고쳐야 합니다.

**배치**: `STACK_AT`에 있는 단계(1·2·6)는 세로로 쌓습니다. `renderWork()`가 프롬프트 패널(`#outSec`)을
`#content` 안의 `secs[STACK_AT[step]]` 앞으로 옮기고 `main`에 `.stack`을 붙입니다. 나머지 단계(3·4·5)에서는
`#outSec`을 오른쪽 칸(`#outCol`)으로 되돌립니다. `#content`를 비우기 전에 항상 먼저 되돌리므로 패널은 지워지지 않습니다.
세로 배치에서 프롬프트 패널 안쪽은 넓은 화면일 때 프롬프트(`.omain`) / 설정·안내 두 칸으로 나뉩니다.

프롬프트 패널은 두 함수로 나뉩니다.

- `renderTool()` — "보낼 AI" 선택과 그 툴에 딸린 설정. LLM 단계(1·2·6)는 스토리/평가 AI 선택 + 답변 언어(1·6만), 이미지 단계(3·4)는 이미지 AI + 레퍼런스 첨부 여부 + 시드(Midjourney), 비디오 단계(5)는 비디오 AI + 시드(ComfyUI). 전체 렌더 때만 다시 그림
- `renderOut()` — 프롬프트, 네거티브, 글자수, 순서 안내(`howLLM/howImg/howVid/howEval`), 툴 팁. 텍스트 입력 중에는 이것만 호출해 포커스를 유지하고, 끝에 `dirty()`로 자동 저장을 예약

AI 선택·레퍼런스·시드가 왼쪽 본문에 중복해서 나오지 않도록 이 패널에만 둡니다.

## 1. i18n
- `L(en,ja,ko)` — 3개 언어 문자열 객체 생성
- `I` — UI 문자열 사전. `t("key")`로 현재 언어 값 반환 (배열 키는 배열 그대로 번역). `fmt(str,{n})`로 `{n}` 치환
- 옵션은 `O(value,en,ja,ko)`로 정의하고 `lb(opt)`로 라벨 표시
- **프롬프트 본문은 항상 영어**. 생성 AI 호환성 때문이며, LLM에게는 `S.ansLang`으로 답변 언어만 지정

## 2. 옵션 테이블
`OUT_TYPES, OUT_DESC, OUT_SHORT, DUR, AUD, LLMS, ROLES, NATS, GEN, BUILDS, SEGS, COLORS, INTRS, FEATS, TIMES,
WEATHERS, DISPS, THEMES, ACCENTS, HMI_STATES, MOODS, LIGHTS, PALS, TEXS, ASPS, SHOTS, CAMS, EMOS, MOTIONS, TRANS`

`opt.v`가 프롬프트에 그대로 들어가는 영어 문구입니다. 선택지를 늘릴 때는 여기만 추가하면 UI와 파서(`pick`)에 자동 반영됩니다.

## 3. 생성 AI 어댑터
```js
IMG_AIS[key] = { name, desc:L(), syntax:"natural"|"short"|"tags", neg:bool, ref:"레퍼런스 첨부 시 붙는 문장", tips:L([...]) }
VID_AIS[key] = { name, desc:L(), syntax:"natural"|"tags"|"comfy", neg:bool, tips:L([...]) }
LLMS[]       = { v, name, desc:L(), tips:L([...]) }
```
- `desc`는 오른쪽 패널의 선택 목록에 "이름 — 설명"으로 표시되어 고르는 기준이 됩니다
- `finish(body, aiKey)` — 이미지 프롬프트 최종 조립. syntax별 스타일 블록 형식, 접두어(nano/vizcom/sdxl), Midjourney 파라미터, 레퍼런스 문장
- `vidOne(scene, i)` — 비디오 AI별 클립 프롬프트. tags/comfy/natural 분기, Veo 사운드, Firefly는 카메라 문장 제외
- `NEG_IMG` / `NEG_VID` — 네거티브 프롬프트 상수

## 4. 상태와 프로젝트 저장
`blank()`가 프로젝트 하나의 초기값 `S`. 주요 필드:
```
step(0~5), draft, otype, dur, aud, ux, llm, ansLang, storyText, assetText
chars[]   {id,name,role,age,nat,gender,auto,hair,outfit,build,extra}
vehicle   {seg,color,intr,feat[]}
locs[]    {id,desc,time,weather}
hmi       {disp,theme,accent}      hmiStates[]   props[]
style     {mood,light,palette,texture[],aspect}
imgAI, sheetAsset, sheetIdx, sheetKind, ref, seed
scenes[]  {id,n,secs,action,loc,who[],shot,cam,hmi,emotion,copy,motion,trans,showCar}
curScene, vidAI, mode6, evalAI, scores[8], evalNotes
```

프로젝트 목록은 `localStorage["uxfs-projects"]`에 `[{id,name,updated,S,uid}]` 배열로 저장합니다.

- `PID` 현재 프로젝트 id, `current()`가 그 객체. `openProject`는 `S`를 프로젝트에 연결하고 `uid`를 기존 id 최대값 이상으로 맞춤
- 자동 저장: 입력·렌더 끝에 `dirty()` → 400ms 디바운스 → `saveNow()`가 `updated`를 갱신하고 헤더 상태 표시. 홈으로 나갈 때와 `beforeunload`에는 즉시 저장
- `createProject(name, withSample)` — `fillSample()`이 `SAMPLE_STORY`/`SAMPLE_ASSETS`를 실제 파서(`parseScenes`/`parseAssets`)로 읽어 예시를 만듦. 파서가 바뀌면 예시도 같이 검증됨
- `duplicateProject`, `deleteProject`(확인창), `importProject(text)`(`{name,S,uid}` 또는 옛 `{S,uid}` 형식 허용), `exportProject()`(Blob 다운로드, 실패 시 클립보드)
- 마이그레이션: 구버전 단일 키 `uxfs-project`가 있으면 "이전 프로젝트"로 감싸고 7단계 인덱스를 6단계로 옮긴 뒤 옛 키 삭제
- `uxfs-last`에 마지막으로 연 프로젝트 id, `uxfs-lang`에 UI 언어

## 5. 자동 추천
- `autoChar(c)` — 나이·성별·역할 → 헤어/의상/체형 기본값. 규칙은 if 체인이라 프로젝트 기준에 맞게 바꾸기 쉬움
- `ageWord(age, gender)` — "in her mid 30s" / "around 7 years old"
- `charLine(c)` — `auto`면 추천값, 아니면 입력값으로 한 줄 묘사. 13세 미만은 boy/girl/child

## 6. 파서
- `parseScenes(text)` — `Scene N` 블록 → `scenes[]`. 미등록 인물·장소는 자동 생성, 번호는 1부터 재부여, `Copy: —`는 빈 값
- `parseAssets(text)` — `CHARACTER:` 등 줄 → 상태에 병합. 동명 인물/장소는 갱신
- `pick(opts, text, default)` — 정확 일치 → 포함 관계 → 번역 라벨 일치 순으로 근접 매칭

## 7. 프롬프트 빌더
`p_story, p_assets, p_sheet, p_scene, p_video, p_eval` — `OUT_FN[step]`으로 단계에 매핑. 모두 순수 함수(상태만 읽음).

## 8. 단계 화면
`step1`(브리프 + 답변 붙여넣기), `step2`(아셋 추출 + 인물/차량/장소/HMI/소품 섹션), `step3`(전체 룩 + 시트),
`step4`(씬 목록 `sceneRows` + 편집기, 위/아래 이동·삭제), `step5`(출력 모드 + 씬별 움직임·전환 + 총 길이),
`step6`(점수 + 수정 단계 링크 + 메모). 씬이 없을 때는 `noScenesBox()`가 1단계 이동과 직접 추가를 제안합니다.

UI 헬퍼: `el, chips, field, sel, txt, toggle, cards, sect, emptyGo, go`. 사용자 입력이 innerHTML로 들어갈 때는 `esc()`.

## 확장 아이디어
- 씬 순서 드래그 정렬 (지금은 위/아래 버튼)
- 시트별 "완료" 체크리스트
- 프롬프트 히스토리 / 버전 비교
- 팀 공용 프리셋(룩·차량)을 별도 JSON으로 분리해 로드
