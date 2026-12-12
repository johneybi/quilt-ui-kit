# QUILT UI 인벤토리

2026-12-04 · 로컬 코드와 문서 기준 · [개발 기준서](quilt_development_plan.md) · [기존 디자인 시스템](design_system.md)

화면을 설계할 때 비슷한 사례를 찾고, 같은 동작을 여러 맥락에서 비교하기 위한 목록이다. 15개 영역에서 근거가 있는 **282개 항목**을 찾았다. 조합 실험에서 키캡과 범례 마커를 추가했다. 마지막에 **추가 탐색 후보 18개 묶음**을 실었다. 디자인 채택, 공통화 범위, 구현 순서는 열어 둔다. Lab의 A·B·C안은 모두 실험 중이다.

한 행은 독립적으로 비교할 질문 하나에 해당한다. 하나의 컴포넌트가 여러 행에 걸칠 수 있다. 예를 들어 입력 요소, 답글 작성 흐름, 비동기 전환을 각각 다룬다. 출처는 해당 행의 일부 또는 전체를 보여주는 사례다. 구현 상태나 작동 여부는 소스에 따라 다르다.

## 빠른 탐색

- [기초 표현과 테마](#기초-표현과-테마) · 16
- [화면 골격과 배치](#화면-골격과-배치) · 17
- [탐색과 위치](#탐색과-위치) · 18
- [버튼과 직접 조작](#버튼과-직접-조작) · 14
- [입력과 선택](#입력과-선택) · 24
- [검색과 데이터 목록](#검색과-데이터-목록) · 23
- [콘텐츠와 정체성](#콘텐츠와-정체성) · 16
- [레이어와 상태 피드백](#레이어와-상태-피드백) · 23
- [수치와 데이터 시각화](#수치와-데이터-시각화) · 25
- [QUILT 커뮤니티·홈·문서](#quilt-커뮤니티홈문서) · 24
- [업무 관리와 협업](#업무-관리와-협업) · 27
- [메시지·지원·파일](#메시지지원파일) · 13
- [거래와 정산](#거래와-정산) · 19
- [계정과 환경설정](#계정과-환경설정) · 8
- [모션과 조작 상태](#모션과-조작-상태) · 17
- [추가 탐색 후보](#추가-탐색-후보) · 18

## 출처와 범위

| 표시 | 자료 | 연결된 행 | 확인 위치 |
| --- | --- | ---: | --- |
| Q | 기존 QUILT | 70 | 원본과 동일 경로의 현행 Svelte 파일 |
| W | 현재 웹 | 22 | 웹 테마, 대시보드와 테마 예제 |
| L | Overview Lab | 44 | 실험용 화면, 차트, 모션 |
| M | 관리자 | 5 | 관리자 로그인 및 폼 부품 |
| T | Tostra | 51 | 사이드 탐색, 분석, 고객, 메시지, 리뷰, 설정, 도움말 |
| N | Nurtra | 75 | 홈, 영업·연락처, 작업, 파일, 캠페인, 보고서, 설정 |
| I | Invelo | 72 | 견적·청구·수금, 지급, 달력, 승인, 세금, 보고서, 설정 |
| A | Accord | 64 | 고객, 활동, 프로젝트, 팀, 업무, 설정 |
| D | TDS·토스 기술 글 | 52 | TDS Mobile의 문서 60개와 토스 기술 글 2개 |

- **QUILT** — `data/design-references/code/quilt/src`의 Svelte 파일 61개와 `apps/web/src`의 79개를 대조했다. 원본 61개의 경로가 모두 현행 웹에 남아 있다. Q 링크는 현재 파일을 연다. 동일 경로에서도 버튼, 카드, 입력 등의 세부 구현은 달라졌다. W는 현재 CSS와 추가 예제, L은 실험실, M은 별도 관리자 앱이다. 빈 디렉터리는 구현 근거에서 제외했다.
- **Code and Chill** — `data/design-references/code/readable/{제품명 소문자}/assets/` 아래 JS 51개와 CSS 45개를 대상으로 화면 이름, 조작 문구, 선택자, 이벤트와 상태 분기를 조사했다. 예를 들어 `I.invoices`는 `invoices-*.js`, `A.tasks.css`는 `tasks-*.css`다. `index`와 `kit`에는 여러 화면의 공통 동작이 들어 있다.
- **토스** — `data/design-references/code/sites/tossmini-docs.toss.im/tds-mobile/`의 문서 폴더명으로 찾는다. `D.asset-intro`는 Asset/check-first, `D.check-first`는 BottomCTA/check-first다. 기술 글은 `sites/toss.tech/article/`에 있다. 토스증권의 실시간 화면은 이번 로컬 집계 범위 밖이다.
- **집계** — 출처별 행 수는 중복된다. 각 행에 비교하기 좋은 출처를 골라 연결했다. CSS는 표현 단서, JS와 Svelte는 구현 단서, TDS 문서는 사용 사례다. 저장된 모든 화면의 실행·접근성 검증은 별도 작업이다. 로컬 자료는 Git에서 제외되므로 아래 외부 자료는 파일명으로 표시했다.

## 같은 UI를 다른 맥락에서 비교하기

| 살펴볼 질문 | 나란히 열어 볼 사례 | 달라지는 조건 |
| --- | --- | --- |
| 목록 행을 얼마나 조밀하게 배치할 수 있나? | Q.post-list · D.list-row-components · I.clients | 긴 제목, 글쓴이, 금액, 부가 동작을 좁은 폭에서 비교 |
| 탭을 바꿀 때 무엇이 유지되는가? | Q.recommended-posts · L.quilt-shell · T.kit | 목록 갱신, 하위 메뉴 교체, 본문 높이 변화 |
| 어느 범위가 하나의 카드인가? | Q.card · L.store-overview · N.home | 단일 지표, 선택형 그룹, 여러 위젯의 경계 |
| 상세를 어디서 열면 목록 맥락이 유지되는가? | Q.detail · L.activity-feed · N.accounts.css · T.messages | 전체 이동, 행 펼침, 서랍, 분할 화면과 복귀 |
| 값이 없을 때 어떤 동작을 제공하는가? | Q.empty-state · T.customers · I.approvals | 최초 생성, 조건 초기화, 처리 완료 |
| 데이터가 바뀌어도 같은 내용을 읽을 수 있는가? | W.comparison-chart · L.morph-area-chart · T.charts | 포인터, 키보드, 모션 감소, 대체 표 |
| 입력 결과를 언제 확정하는가? | Q.comment-composer · A.settings · I.index | 즉시 제출, 변경 일괄 저장, 초안과 발송 |

## 기초 표현과 테마

| UI | 비교할 구성과 상태 | 소스 |
| --- | --- | --- |
| 색상 스케일 | Dusty 명도 단계, 중간 단계의 용도와 시각 보정 | [W.app] · [L.lab-explorer] · D.colors · D.tds-color-system-update |
| 의미 색상 | 강조·성공·주의·오류를 배경, 글자, 아이콘에 적용 | [Q.alert] · [W.app] · D.colors |
| 영역별 팔레트 | 같은 위젯을 서로 다른 팔레트와 밀도로 비교 | [W.theme-preview] · I.settings |
| 표면과 투명도 | 일반 본문, 패널을 묶는 바탕, 반투명 카드, 불투명 팝오버 | [W.app] · [L.lab-explorer] |
| 경계와 깊이 | 내측 하이라이트, 외곽선, 패널과 떠 있는 메뉴 그림자 | [W.app] · I.index.css |
| 구분선 | 영역 전체 폭, 행 안쪽, 양 끝에 여백을 둔 세로선 | D.border · [L.quilt-shell] |
| 모서리와 형태 | 필, 원형, 라운드 패널, 한쪽 모서리만 둥근 본문 | [Q.pill-tabs] · [L.quilt-shell] · I.index.css |
| 여백과 밀도 | 화면 여백, 카드 패딩, 행 높이, 컨트롤 높이를 따로 비교 | [W.theme-preview] · [W.app] · [L.quilt-shell] |
| 서체 위계 | 페이지 제목, 섹션 제목, 본문, 보조 정보, 캡션 | D.typography · [Q.design-system] |
| 수치 표기 | 자릿수 정렬, 금액 단위, 축약 수, 부호와 증감률 | [Q.post-card] · [L.store-overview] · A.dashboard |
| 시간 표기 | 상대 시각과 날짜 전환, 오늘·기한 경과·예정 구분 | [Q.post-card-list] · N.tasks |
| 긴 텍스트 | 메뉴명, 제목, 부가 정보의 줄바꿈과 말줄임 | D.toss-design-system · [Q.post-list] · I.index.css |
| 이미지 프레임 | 아이콘·사진의 크기, 자르기, 배경, 비율 | D.asset-intro · D.frame · D.asset · [Q.gallery-card] |
| 모드 전환 | 라이트·다크·시스템 선택과 미리보기 | [Q.header] · [W.account-actions] · T.settings · D.tds-mobile |
| 초점과 선택 표현 | 키보드 포커스 링, 현재 위치, 선택 배경을 비교 | [Q.button] · [Q.navigation] · N.settings |
| 브랜드 조합 | 엠블럼과 워드마크, 축소 표시, 다크 모드 대비 | [Q.header] · [L.quilt-shell] · T.index.css |

## 화면 골격과 배치

| UI | 비교할 구성과 상태 | 소스 |
| --- | --- | --- |
| 상단형 셸 | 브랜드, 탐색 링크, 우측 계정 동작을 한 줄에 배치 | [W.app-shell] · I.index.css |
| 좌측형 셸 | 사이드 탐색과 상단 도구, 접힌 레일 비교 | T.index.css · A.index.css |
| 2단 탐색 셸 | 상단 섹션 선택에 따라 왼쪽 메뉴와 본문 교체 | [L.quilt-shell] |
| 커뮤니티 셸 | 홈 피드, 게시판 탐색, 추가 메뉴 서랍 | [Q.routes] · [Q.header] · [Q.sidebar] |
| 문서 셸 | 목차와 본문, 현재 섹션 추적, 좁은 화면 목차 | [Q.design-system] · [Q.navigation] |
| 페이지 머리글 | 제목·설명·보조 라벨과 우측 기간 선택·동작 | D.top · [W.overview] · I.index.css |
| 섹션 머리글 | 아이콘과 제목, 건수, 전체 보기, 보조 버튼 | [Q.widget-heading] · [Q.group-header] · [Q.recommended-header] |
| 대시보드 그리드 | 큰 추이 차트와 좁은 보조 열, 하단 균등 분할, 단일 열 | [L.store-overview] · N.dashboards.css |
| 위젯 배치 편집 | 항목 위아래 이동, 제거, 기본 배치 복구 | N.dashboards |
| 목록과 상세 분할 | 선택한 행과 상세 패널을 나란히 표시, 모바일 목록 복귀 | T.messages · N.accounts.css |
| 설정 레이아웃 | 섹션 탭과 폼 영역, 변경 저장 바 | A.settings.css · N.settings |
| 로그인 분할 화면 | 폼과 브랜드 이미지의 2열 구성, 작은 화면의 폼 집중 | [M.login-form] · I.index.css |
| 콘텐츠 카드 구조 | 헤더, 제목, 설명, 액션, 본문, 하단 영역의 조합 | [Q.card] · [Q.card-header] · [Q.card-title] · [Q.card-description] · [Q.card-action] · [Q.card-content] · [Q.card-footer] |
| 전체 폭 카드 | 카드 가장자리까지 연결되는 표·목록과 내부 패딩형 본문 | T.index.css · I.index.css |
| 고정 하단 동작 | 단일·이중 CTA, 고정 영역과 스크롤 본문의 관계 | D.check-first · D.Single · D.Double · D.fixed-bottom-cta |
| 하단 안내 영역 | 중요 안내와 보조 설명을 행동 영역 근처에 묶기 | D.bottom-info |
| 반응형 그리드 목록 | 열 개수 변화, 썸네일 비율, 아이템 간격 | D.grid-list · [Q.gallery-grid] |

## 탐색과 위치

| UI | 비교할 구성과 상태 | 소스 |
| --- | --- | --- |
| 건너뛰기 링크 | 키보드로 반복 탐색을 건너뛰고 본문에 진입 | [W.app-shell] · A.index.css |
| 스크롤 반응 헤더 | 아래로 숨김, 위로 복귀, 고정 시 경계 변화 | [Q.header] · I.index.css |
| 접이식 사이드바 | 텍스트와 건수 숨김, 아이콘 상태의 메뉴명 제공 | [L.quilt-shell] · T.index.css |
| 계층형 메뉴 | 단독 링크와 접히는 하위 메뉴, 로딩과 오류 | [Q.sidebar] · [Q.accordion] · [Q.accordion-trigger] · [Q.accordion-content] · [Q.accordion-item] |
| 모바일 탐색 서랍 | 열기, 닫기, 메뉴 선택 후 복귀 | [Q.header] · [W.app-shell] · [L.quilt-shell] |
| 전체 메뉴 탐색기 | 영역별 페이지와 하위 화면을 펼쳐 보기 | I.index.css · T.index.css |
| 섹션 탭 | 활성 밑줄, 아이콘과 텍스트, 하위 화면 전환 | [L.quilt-shell] · D.tab |
| 필 탭 | 게시판 기간·분류 선택, 숨길 항목과 여러 줄 배치 | [Q.pill-tabs] · [Q.recommended-tabs] · [Q.news-tabs] |
| 세그먼트 컨트롤 | 텍스트형·아이콘형, 이동하는 선택 배경 | D.segmented-control · I.index.css · [L.sliding-pill] |
| 가로 스크롤 칩 | 폭이 좁을 때 필터 목록 탐색 | N.index.css |
| 경로와 복귀 | 레코드 경로, 이전 목록으로 돌아가기 | N.leads.css · [Q.detail] |
| 페이지 번호 | 이전·다음, 현재 페이지, 생략 구간과 양 끝 처리 | [Q.pagination] · N.leads |
| 더 보기 | 목록 아래 추가 항목 노출과 별도 전체 목록 링크 | A.activity.css · [Q.gallery-grid] · D.list-footer |
| 문자 인덱스 | 이름순 연락처의 첫 글자로 건너뛰기 | N.contacts |
| 레코드 단계 탐색 | 진행 단계, 현재 단계와 전환 가능한 상태 | A.index.css · N.leads |
| 키캡 | 단축키와 차트 탐색에 쓰는 개별 키의 모양과 눌림 | Design Lab · `keycap.svelte` |
| 단축키 안내 | 키캡, 검색 호출 키, 단축키 도움말 | N.index · A.index.css |
| 계정 메뉴 | 프로필 요약, 테마 선택, 타 화면 이동 | [W.account-actions] · [L.overview-lab] |

## 버튼과 직접 조작

| UI | 비교할 구성과 상태 | 소스 |
| --- | --- | --- |
| 기본 버튼 | 주요·보조·외곽선·고스트·위험 동작, 크기와 비활성 | [Q.button] · D.button · [M.button] |
| 텍스트 버튼과 링크 | 문장 속 행동, 화면 이동과 명령의 구분 | [Q.button] · D.text-button |
| 아이콘 버튼 | 심볼 단독, 원형·사각형, 접근 가능한 이름 | D.icon-button · [Q.header] · T.index.css |
| 아이콘과 상태 점 | 알림 존재, 개수, 읽음 전환 | [W.account-actions] · I.index.css |
| 입체 공감 버튼 | 눌림 애니메이션, 선택 유지, 라벨과 툴팁 | [Q.neo-key-button] |
| 토글 버튼 그룹 | 기간과 지표 선택, 눌림 상태 노출 | [Q.pill-tabs] · [L.store-overview] |
| 더보기 메뉴 | 행별 옵션, 구분선, 위험 항목 | D.menu · A.tasks · T.index.css |
| 복사 동작 | 링크·이메일·리포트 복사와 성공 피드백 | A.projects · A.team · [L.overview-lab] |
| 내보내기 동작 | 표 데이터, 명세 행, 매출 CSV 내보내기 | A.tasks · I.invoices · T.overview |
| 즐겨찾기와 플래그 | 보관한 파일 필터, 메시지 플래그 설정과 해제 | N.files · T.messages |
| 끌어서 이동 | 드는 상태, 원래 자리, 드롭 대상, 빈 열 | A.index.css · N.opportunities · I.estimates.css |
| 터치와 대체 이동 | 길게 눌러 이동, 메뉴에서 이동할 단계 선택 | N.opportunities · I.estimates |
| 인라인 빠른 추가 | 행 이름 입력, 빈 값 안내, 할 일 추가 | A.tasks · A.index.css |
| 전체 행과 내부 버튼 | 카드 선택, 펼침, 별도 옵션을 가진 복합 행 | A.index.css · N.contacts.css |

## 입력과 선택

| UI | 비교할 구성과 상태 | 소스 |
| --- | --- | --- |
| 필드 구성 | 라벨, 필수 표시, 설명, 오류 메시지와 입력의 연결 | A.index.css · [M.label] · D.text-field |
| 한 줄 입력 | 제목, 이름, 이메일, 전화번호, 값 지우기 | [Q.input] · D.text-field · N.index |
| 비밀번호 입력 | 내용 숨김, 보기 전환, 미입력 피드백 | [M.login-form] · I.index.css · D.text-field |
| 분할 입력 | 여러 칸의 값, 일부 가림, 칸 사이 이동 | D.split-text-field |
| 여러 줄 입력 | 고정·자동 높이, 댓글과 문의 작성 | [Q.textarea] · D.text-area · [Q.comment-composer] |
| 검색 필드 | 검색 아이콘, 힌트, 입력 초기화와 제출 | D.search-field · [Q.board-toolbar] · I.clients |
| 금액 입력 | 통화 표시와 금액, 합계에 반영하는 값 | I.index.css · I.invoices |
| 수량 증감기 | 빼기·더하기로 정수 조절, 항목 수량 | D.numeric-spinner · I.index.css |
| 슬라이더 | 연속 범위에서 값 선택 | D.slider |
| 날짜·시간 입력 | 기한, 행사 일시, 과거 날짜 검증 | T.index · N.index |
| 선택 상자 | 옵션 목록, 정렬 기준과 소형 필터 | [Q.board-toolbar] · I.index.css |
| 단일 선택 그룹 | 리드 상태, 팁 금액, 보고서 지표 | N.leads · I.checkouts · N.reports |
| 체크박스 | 선택과 해제, 완료 여부, 레이블 영역 | D.checkbox · N.tasks |
| 스위치 | 설정 행의 켜짐·꺼짐, 설명과 함께 배치 | D.switch · A.settings.css |
| 선택 카드 | 팔레트·테마 썸네일과 선택 표시 | A.settings.css · T.settings |
| 담당자 선택 | 아바타와 이름, 전체 담당자 필터 | N.opportunities.css · A.tasks |
| 별점 입력 | 아이콘 수로 평가, 평점 표시와 조작 구분 | D.rating · T.reviews |
| 숫자·문자 키패드 | 숫자 전용, 영문, 보안 입력 패널의 배치 | D.number-keypad · D.alphabet-keypad · D.full-secure-keypad |
| 그룹 약관 동의 | 여러 동의 항목 묶기, 하위 항목 펼침, 버전별 구조 | D.v3 · D.v4 |
| 반복 행 편집 | 항목 추가·삭제, 수량·단가 변경, 합계 재계산 | I.index · I.invoices |
| 필드 검증 | 필수값, 유효한 날짜, 중복 이름, 오류 설명 | N.reports · N.index · [Q.input] |
| 저장할 변경 표시 | 수정 중인 값, 저장·취소, 이탈 시 확인 | A.settings · N.settings |
| 초안과 최종 제출 | 임시 저장, 발송, 초안 복제 | I.index · I.invoices |
| 파일 입력 | 시스템 선택기와 드롭 영역, 업로드 대기 항목 | N.files · N.files.css |

## 검색과 데이터 목록

| UI | 비교할 구성과 상태 | 소스 |
| --- | --- | --- |
| 통합 검색 팔레트 | 단축키 호출, 그룹별 결과, 키보드 이동과 닫기 | N.index · A.index.css |
| 목록 검색 도구막대 | 분류와 검색어, 정렬, 검색 실행을 한 줄에 배치 | [Q.board-toolbar] · I.clients |
| 다중 조건 필터 | 유형·상태·도시 조합, 조건 지우기 | T.customers |
| 필터 칩 묶음 | 종류별 전환, 선택 건수, 전체 보기 | A.activity.css · N.campaigns.css |
| 기간 탐색 | 프리셋, 이전·다음 주, 월·분기·연 단위 | T.overview · [W.overview] |
| 정렬 메뉴 | 최신순·공감순·댓글순 또는 이름·금액순 | [Q.board-toolbar] · [W.theme-preview] · I.clients |
| 목록 헤더와 푸터 | 섹션 제목, 보조 정보, 아래 동작 영역 | D.list-header · D.list-footer |
| 슬롯형 목록 행 | 앞쪽 에셋, 중앙 내용, 끝쪽 값이나 조작 | D.list-row-overview · D.list-row-components · D.list-row-legacy · I.index.css |
| 키와 값 행 | 정보명과 값을 좌우 배치, 긴 값의 정렬 | D.table-row · N.accounts |
| 접고 펴는 행 | 질문과 답, 거래 요약과 상세 | D.board-row · [L.activity-feed] |
| 촘촘한 텍스트 목록 | 분류, 제목, 글쓴이, 날짜, 수치 열 | [Q.post-list] · [Q.simple-post-list] |
| 카드형 목록 | 제목과 메타 정보, 상대 시각, 빈 목록 | [Q.post-card-list] |
| 데이터 표 | 헤더·행·수치 정렬, 선택 가능한 행, 좁은 화면의 열 | I.index.css · N.accounts.css |
| 표 요약 영역 | 건수, 하단 합계, 금액과 비중 | I.index.css · I.reports.css |
| 복합 셀 | 아바타·기업 마크, 2행 텍스트, 우측 상태 | N.accounts.css · T.index.css |
| 행 상세 보기 | 선택 표시, 오른쪽 상세, 연관 레코드 | N.accounts.css · I.invoices |
| 날짜별 피드 | 날짜 구획, 활동 종류 아이콘, 참여자와 시간 | A.activity.css · A.activity-kinds |
| 그룹 목록 | 기한별 할 일, 상태별 접기, 그룹 건수 | N.tasks.css · A.tasks |
| 보기 전환 | 같은 항목을 보드와 목록 또는 달력과 일정으로 탐색 | A.tasks · I.calendar |
| 순위 목록 | 순번, 이름, 금액, 상대 길이 막대 | [L.rank-bars] · A.dashboard.css |
| 상세 정보 묶음 | 필드 쌍, 연락처, 연결된 업무와 기록 | N.accounts · A.index.css |
| 필터 결과 없음 | 조건을 지우거나 전체 항목으로 돌아가기 | T.customers · I.estimates |
| 저장된 검색·보고서 목록 | 이름 검색, 정렬, 다시 열기와 복제 | N.reports |

## 콘텐츠와 정체성

| UI | 비교할 구성과 상태 | 소스 |
| --- | --- | --- |
| 아바타 | 사진·이니셜 대체, 크기, 로드 실패 | [Q.avatar] |
| 아바타 스택 | 멤버 겹침, 초과 인원, 이름 힌트 | A.index.css · A.projects.css |
| 온라인 상태 | 아바타 점과 접속 여부, 비활성 상태 | A.index.css · A.team |
| 조직 마크 | 회사 로고 타일, 계정과 담당자의 구분 | A.index.css · N.accounts.css |
| 배지 | 분류·작성자·상태를 짧은 라벨로 표기 | [Q.badge] · [Q.comment-thread] · D.badge |
| 상태 필과 태그 | 단계별 색, 위험·임박, 복수 메타데이터 | A.index.css · [Q.detail] |
| 키워드 배지 묶음 | 최대 표시 수와 줄바꿈 | [Q.keyword-badges] |
| 이미지 카드 | 16대9 이미지와 제목, 갤러리 배치 | [Q.gallery-card] · [Q.gallery-grid] |
| 단락과 장문 | 읽기용 본문, 제목과 목록의 위계 | D.paragraph · D.post · [Q.detail] |
| 강조 영역 | 특정 콘텐츠를 강조하는 배경 또는 표시 | D.highlight |
| 말풍선 | 발신자와 수신자의 모양·방향·색 구분 | D.bubble |
| 메시지 미리보기 | 보낸 사람, 제목, 요약, 시간, 미열람 표시 | T.messages.css |
| 메모 블록 | 고객별 메모 읽기와 편집, 저장 | T.customers · A.index.css |
| 리뷰 항목 | 점수와 본문, 출처, 답변 유무와 작성 | T.reviews |
| 고객 프로필 | 사진·연락처·소속·담당자, 최근 활동 | N.contacts · T.customers |
| 요약 통계 띠 | 여러 지표를 한 면에 모아 동일 기준으로 비교 | A.activity.css · N.campaigns.css |

## 레이어와 상태 피드백

| UI | 비교할 구성과 상태 | 소스 |
| --- | --- | --- |
| 팝오버 | 계정, 알림, 점수 상세를 트리거 주변에 표시 | [W.account-actions] · I.index.css |
| 도구 설명 | 아이콘 설명, 멤버명, 차트 값 | D.tooltip · A.projects.css · [L.morph-area-chart] |
| 컨텍스트 메뉴 | 항목별 동작, 위험 명령과 구분선 | A.index.css · A.tasks |
| 알림 다이얼로그 | 확인이 필요한 단일 안내 | D.dialog · D.alert-dialog |
| 확인 다이얼로그 | 삭제·초기화·변경 폐기와 취소 선택 | D.confirm-dialog · A.settings · A.tasks-kit |
| 입력 모달 | 제목, 스크롤 본문, 하단 취소·저장 | D.modal · A.index.css · I.index |
| 상세 드로워 | 기록 상세 확인과 편집, 고정 동작 영역 | A.tasks-kit.css · N.accounts.css |
| 바텀시트 | 손잡이, 하단 열림, 페이지 초점 유지 | D.bottom-sheet · I.index.css |
| 배경 차단막 | 오버레이 뒤 화면 감광과 스크롤 제어 | A.index.css · [L.quilt-shell] |
| 인라인 알림 | 정보·성공·경고·오류와 역할별 아이콘 | [Q.alert] |
| 토스트 | 짧은 처리 결과와 여러 알림의 배치 | D.toast · I.index.css |
| 실행 취소 토스트 | 완료·삭제·초대 취소 직후 복원 동작 제공 | A.tasks · A.team · A.index.css |
| 알림 센터 | 미열람 점, 최근 알림 목록, 읽을 내용 없음 | [W.account-actions] · N.index.css |
| 스켈레톤 | 텍스트·반복 행·추천 글의 로딩 자리 | [Q.skeleton] · [Q.skeleton-loader] · D.skeleton |
| 로더 | 대기 중인 작업의 진행 표시 | D.loader |
| 진행 막대 | 파일별 업로드율과 처리 진행도 | D.progress-bar · N.files.css |
| 단계별 진행 | 완료·현재·남은 단계와 연결선 | D.progress-stepper · I.kit |
| 설명형 단계 목록 | 단계 제목·설명, 우측 아이콘과 버튼 | D.stepper |
| 초기 빈 상태 | 아직 생성된 항목이 없을 때 안내 | [Q.empty-state] · I.clients |
| 완료 후 빈 상태 | 대기 요청 처리 완료, 오늘 할 일 없음 | I.approvals · N.tasks |
| 실패와 사라진 항목 | 데이터 로드 오류, 삭제된 글·파일의 자리 | [Q.sidebar] · [Q.comment-thread] · N.files |
| 전체 화면 결과 | 성공 또는 실패 제목, 안내와 후속 행동 | D.result |
| 인라인 저장 피드백 | 제목 편집 저장 표시와 일시적 강조 | A.tasks-kit · A.tasks-kit.css |

## 수치와 데이터 시각화

| UI | 비교할 구성과 상태 | 소스 |
| --- | --- | --- |
| 지표 카드 | 라벨, 주 수치, 단위, 이전 기간 대비, 보조 그래프 | A.dashboard.css · N.home.css · [W.overview] · N.home |
| 선택형 지표 그룹 | 한 영역에서 지표를 바꾸고 하단 추이 갱신 | [L.store-overview] |
| 증감 표시 | 상승·하락·보합, 변화량과 비교 기준 | A.index.css · [W.overview] |
| 스파크라인 | 작은 추이 경로와 채움, 지표 카드 내 배치 | [L.sparkline] · T.overview.css |
| 미니 막대 묶음 | 짧은 기간 변화와 특정 시점 강조 | I.charts · N.home.css |
| 단일 세로 막대 | 범주별 높이와 색, 축과 레이블 | D.bar-chart · N.charts |
| 비교 막대 | 현재·이전 값 쌍, 오늘과 미래 구간 | A.index.css · T.charts |
| 가로 막대 | 항목별 상대 길이, 고정 폭 수치 열 | N.charts · [L.rank-bars] |
| 범례 마커 | 범례와 팔레트의 색상 및 모양 구분 | Design Lab · `marker.svelte` |
| 누적 구간 막대 | 구간별 비중, 색상 키와 총액 | I.clients.css · A.projects.css |
| 추이선·면적 차트 | 선과 아래 채움, 격자와 시간 축 | I.charts · N.charts |
| 두 기간 비교 | 실선·점선, 범례와 합계, 기간별 차이 | [W.comparison-chart] · [L.morph-area-chart] |
| 도넛 차트 | 구성비 조각, 중앙 수치, 범례 | T.charts · I.charts |
| 링 지표 | 단일 진행률, 목표 달성도, 상태 점수 | [L.health-ring] · A.dashboard.css · I.overview |
| 게이지 | 기준 호와 현재 값, 숫자·보조 캡션 | A.index.css |
| 수준 미터 | 재고·저장 공간 사용량과 임계 상태 | T.analytics.css · N.files |
| 퍼널 | 도달부터 전환까지 단계별 수와 비율 | N.campaigns · N.dashboards |
| 분포도 | 별점별 빈도와 평균 점수, 부분 채움 | T.reviews.css |
| 예측 구간 | 실적과 미래 추정치를 시각적으로 구별 | T.analytics · T.charts |
| 목표 대비 실적 | 팀원별 할당량과 달성률, 순위 | A.team · A.team.css |
| 데이터 포인트 탐색 | 십자선, 현재·비교 점, 경계에서 방향을 바꾸는 툴팁 | [L.morph-area-chart] · A.dashboard.css |
| 차트 대체 표현 | 키보드 초점, 기간별 수치 표, 그래프 설명 | [L.morph-area-chart] · I.charts · T.charts |
| 지표와 상세 표 연결 | 요약 그래프와 기간별 매출·원가·마진 행 | T.analytics |
| 보고서 구성기 | 측정값·그룹·기간·차트 형태 변경과 결과 미리보기 | N.reports · I.reports |
| 저장한 보고서 | 이름 입력, 중복 확인, 공유 링크, 복제와 다시 편집 | N.reports · I.reports |

## QUILT 커뮤니티·홈·문서

| UI | 비교할 구성과 상태 | 소스 |
| --- | --- | --- |
| 피드 조합 | 추천 글, 새로운 소식, 알뜰구매, 갤러리, 소모임 위젯의 순서 | [Q.home] |
| 추천 글 위젯 | 시간대별 탭, 합산 통계, 초기 로딩과 전환 중 이전 결과 유지 | [Q.recommended-posts] · [Q.recommended-tabs] |
| 추천 수 행 | 수치 배지와 제목, 소형 목록 반복 | [Q.post-card] · [Q.rec-list] |
| 트렌드 요약 카드 | 키워드, 통계와 진행 바, 좁은 화면의 정보 축약 | [Q.ai-trend-card] |
| 헤드라인 순환 | 시간에 따라 문장 교체, 데이터 교체 시 타이머 정리 | [Q.headline-rotator] |
| 새 소식 모듈 | 소식·정보·사용기·공지 탭과 간단한 제목 행 | [Q.new-board] · [Q.news-tabs] · [Q.simple-post-list] |
| 알뜰구매 모듈 | 구매·자유게시판·평점 전환과 전용 목록 | [Q.economy-tabs] · [Q.economy-tabs-tabs] · [Q.economy-post-list] |
| 소모임 추천 | 기간 선택, 소모임별 글과 더보기 | [Q.group-tabs] · [Q.group-tabs-tabs] · [Q.group-post-list] |
| 갤러리 위젯 | 이미지 목록, 제목, 전체 보기와 로드 실패 | [Q.gallery-grid] · [Q.gallery-card] |
| 게시판 도구 | 분류, 제목·글쓴이 검색, 최신·공감·댓글 정렬 | [Q.board-toolbar] · [Q.board-preview] |
| 게시판 보기 비교 | 촘촘한 행과 카드형 정보 배치, 로딩·빈 상태 예제 | [Q.post-list] · [Q.post-card-list] · [Q.board-preview] |
| 게시글 보조 표시 | 새 글, 이미지 첨부, 댓글 수, 분류 배지 | [Q.post-list] |
| 게시판 목록과 이동 | 목록 페이지, 현재 위치와 상세 링크 | [Q.free] · [Q.pagination] |
| 게시글 헤더 | 태그, 제목, 글쓴이, 작성 시각과 조회 수 | [Q.detail] |
| 게시글 읽기 | 본문, 여러 첨부 이미지, 상단·하단 목록 복귀 | [Q.detail] |
| 댓글 스레드 | 댓글과 답글 관계, 작성자 배지, 공감 수 | [Q.comment-thread] |
| 삭제 댓글 자리 | 지워진 텍스트를 대체하는 안내와 답글 맥락 | [Q.comment-thread] |
| 답글 작성 | 답글 대상 표시, 취소, 작성 영역과 제출 | [Q.comment-composer] |
| 댓글 반응 | 읽기용 공감 수와 선택 가능한 공감 버튼, 눌림 상태 | [Q.comment-thread] · [Q.comment-preview] |
| 댓글 예제 | 작성·답글·공감을 로컬에서 시험하고 결과 안내 | [Q.comment-preview] |
| 문서 표본 | 구현 예시와 사용법 펼치기, 목차 이동 | [Q.specimen] · [Q.example-section] · [Q.navigation] |
| 테마 실험 표본 | 팔레트·모드·밀도 변경, 정렬 메뉴가 포함된 통계 예제 | [W.theme-preview] |
| 시안 비교 도구 | A·B·C 전환, 밀도 조절, 모션 다시보기, 도구 접기 | [L.overview-lab] |
| 색상 견본 | 배경, 패널, 오버레이, 중립 단계의 병렬 비교 | [L.lab-explorer] |

## 업무 관리와 협업

| UI | 비교할 구성과 상태 | 소스 |
| --- | --- | --- |
| 칸반 보드 | 열별 건수·합계, 카드 이동과 빈 열 표시 | A.index.css · T.explore.css · I.estimates.css |
| 영업 기회 카드 | 거래 금액·담당자·설명, 펼침과 하위 작업 | A.index.css · N.opportunities |
| 상실 처리 영역 | 일반 이동 대상과 거래 종료 드롭 영역 구분 | N.opportunities |
| 할 일 목록 | 기한·우선순위·담당자와 완료 체크, 다시 열기 | A.tasks · N.tasks |
| 할 일 상세 편집 | 서랍에서 이름, 우선순위, 연결 고객, 기한 변경 | A.tasks-kit |
| 업무 보드 | 우선순위별 열, 담당자 필터, 완료 항목 토글 | A.tasks · A.tasks.css |
| 일간 업무함 | 나와 팀, 오늘·연체·내일 분류, 내일로 연기 | N.tasks |
| 주간 일정 띠 | 전주·다음 주, 일자 선택과 비어 있는 날 | T.overview |
| 월 달력 | 이전·다음 달, 오늘, 다른 달 날짜, 일정 유형 범례 | I.calendar · I.calendar.css |
| 일정 목록 | 다가오는 기간의 일정과 날짜별 예정 금액 | I.calendar · I.recurring · I.recurring.css |
| 일정 작성 | 날짜·시간·종류·소요 시간·장소·담당자 | T.index |
| 활동 기록 작성 | 전화·메일·회의·메모를 고객별로 기록 | A.activity · A.activity-kinds |
| 활동 타임라인 | 단계 변경, 성사와 작업 이력, 최근 활동 | A.index.css · N.leads |
| 프로젝트 요약 | 팀, 일정 범위, 연결 거래, 작업 현황 | A.projects.css |
| 마일스톤 편집 | 단계 노드, 날짜 누락, 추가·삭제 | A.projects · A.projects.css |
| 예산 추적 | 월별 계획과 집행 금액, 예산 편집 | A.projects · A.projects.css |
| 팀 명단 | 역할별 보기, 실적, 온라인 여부와 상세 연결 | A.team · A.team.css |
| 팀원 초대 | 이메일과 역할 지정, 재발송, 초대 철회 | A.team · N.settings |
| 역할·권한 비교 | 역할별 접근 범위, 승인 가능 금액 | N.settings · I.settings |
| 고객 디렉터리 | 이름·지역·상태 검색, 구매 이력과 노트 | T.customers |
| 연락처 주소록 | 카드와 색인, 소속 필터, 최근 연락 | N.contacts |
| 기업 계정 상세 | 담당자, 고객 기간, 사용량, 거래와 연락처 | N.accounts |
| 리드 레코드 | 단계 선택, 양식 보기, 접점 이력, 전환과 제외 사유 | N.leads |
| 중복 검토와 병합 | 중복 후보 검토, 개별 병합과 전체 병합 | N.leads |
| 시장 탐색 카드 | 지역 필터, 성장 지표와 일정 이동 | T.explore |
| 캠페인 운영 | 예약·진행·일시정지, 예산과 전환 퍼널 | N.campaigns |
| 영업 예측 | 단계별 확률과 예상 금액을 합산한 전망 | N.opportunities · N.dashboards |

## 메시지·지원·파일

| UI | 비교할 구성과 상태 | 소스 |
| --- | --- | --- |
| 받은 편지함 | 목록 검색, 선택 전 안내, 읽음과 플래그 | T.messages |
| 메시지 스레드 | 대화 이력, 답장 입력, 빈 답장 검증과 전송 | T.messages · T.messages.css |
| 보관함 이동 | 보관, 받은 편지함 복귀와 안 읽음 처리 | T.messages |
| 리뷰 관리 | 별점·채널 필터와 미답변 모아 보기 | T.reviews |
| 공개 답변 작성 | 리뷰별 답변 편집, 게시, 판매 페이지에서 제거 | T.reviews |
| 도움말 탐색 | 키워드와 주제별 검색, FAQ 펼침과 결과 없음 | N.help · I.help.css |
| 문서 만족도 | 도움 여부 선택과 응답 후 안내 | I.help · N.help |
| 문의 작성 | 주제·제목·상세·우선순위, 내 문의 목록 | T.help · I.help |
| 파일 브라우저 | 폴더, 즐겨찾기, 파일 종류, 정렬과 검색 | N.files |
| 업로드 대기열 | 드롭 영역 강조, 파일별 이름과 진행률 | N.files.css · N.files |
| 파일 상세 | 크기·등록자·폴더·연관 기록과 활동 이력 | N.files |
| 파일 명령 | 다운로드, 삭제, 존재하지 않는 파일 안내 | N.files |
| 저장 용량 요약 | 사용량과 한도, 요금제 표시 | N.files |

## 거래와 정산

| UI | 비교할 구성과 상태 | 소스 |
| --- | --- | --- |
| 주문·환불 피드 | 금액 부호와 종류, 항목별 펼침 | [L.activity-feed] · [W.activity-list] · [L.overview-lab] |
| 스토어 정산 요약 | 정산 예정일과 금액, 상세 화면 이동 | [L.store-overview] |
| 상품 성과 | 판매 순위와 금액, 항목별 가로 막대 | [L.store-overview] · [L.rank-bars] |
| 재고 비교 | 상품별 재고 수준, 예상 소진 기간, 부족 경고 | T.analytics |
| 구독과 고객군 | 구독 상태·다음 일정, 세그먼트별 고객 탐색 | T.customers · T.customers.css |
| 견적 보드 | 견적 단계, 만료 임박, 수락률과 청구서 전환 | I.estimates |
| 청구서 작성 | 고객·프로젝트·결제 기한·세금·서비스 행 | I.index |
| 청구서 상세 | 수신처, 단가와 수량, 복제·무효 처리 | I.invoices |
| 수금 현황 | 미수금, 연체, 회수 소요일과 예정 금액 | I.invoices |
| 연체 구간 분석 | 고객별 잔액과 기간별 누적 구간 | I.clients · I.clients.css |
| 수금 알림 관리 | 청구서 목록에서 연체 구간과 리마인더 화면 전환 | I.kit · I.invoices |
| 결제 내역 | 방법·출처 필터, 입금액·수수료와 처리 상태 | I.payments |
| 지급과 계좌 | 지급 가능액, 지급 기록, 계좌별 보기 | I.payments · I.payments.css |
| 반복 청구 | 월 반복 수익, 활성·일시정지, 다음 실행과 자동 발송 | I.recurring |
| 결제 링크 목록 | 주소, 조회 수, 결제 전환율과 활성 상태 | I.checkouts · I.checkouts.css |
| 결제 미리보기 | 결제 대상과 금액, 팁 선택, 결제 수단 입력 | I.checkouts |
| 승인 요청함 | 종류·요청자·금액·사유와 결정 동작 | I.approvals · I.approvals.css |
| 결정 이력 | 대기·결정 완료 분리, 결정별 필터와 빈 상태 | I.approvals |
| 세금 요약 | 분기 상태, 마감일, 세율과 신고 금액 세부 행 | I.taxes · I.taxes.css |

## 계정과 환경설정

| UI | 비교할 구성과 상태 | 소스 |
| --- | --- | --- |
| 관리자 로그인 | 이메일·비밀번호·제출, 로고 패널과 하단 문구 | [M.login-form] · [M.input] · [M.label] · [M.button] · [M.card] |
| 프로필 설정 | 이름·직무·업무 이메일과 프로필 미리보기 | N.settings · A.settings |
| 조직 설정 | 법인명·주소·통화·운영 요일과 청구 정보 | T.settings · I.settings |
| 영업 단계 설정 | 영업 흐름과 성사율 계산 설명 | A.settings · A.settings.css |
| 알림 설정 | 이벤트별 스위치, 요약 알림과 알림음 | A.settings · I.settings |
| 외관 설정 | 테마, 팔레트, 프레임, 포커스 링과 배경 편집 | T.settings · N.settings |
| 설정 미리보기 | 검색·버튼·선택 항목을 실제 데이터와 함께 비교 | I.settings · N.settings |
| 기본값 복원 | 외관 초기화와 데모 데이터 초기화의 범위 표시 | T.settings · A.settings |

## 모션과 조작 상태

| UI | 비교할 구성과 상태 | 소스 |
| --- | --- | --- |
| 초기 진입 순서 | 로고, 탐색, 사이드 메뉴, 본문, 카드의 시차 | [L.lab-motion] |
| 화면 전환 | 본문만 바꾸는 전환과 브라우저 뷰 전환의 비교 | [L.lab-motion] · T.index |
| 탭 전환 | 내용의 높이·투명도 변화와 현재 탭 표시 | T.kit · I.kit |
| 선택 표시 이동 | 탭 밑줄과 메뉴 배경이 이동하고 크기 변경을 따라감 | [L.selection-marker] · [L.sliding-pill] |
| 사이드바 전환 | 너비, 텍스트 가시성과 아이콘 위치 변화 | [L.quilt-shell] |
| 서랍 진입과 이탈 | 열고 닫을 때 서로 다른 이동 속도와 방향 | [L.quilt-shell] |
| 카드·버튼 피드백 | 호버 부양, 누를 때 축소, 누름 해제 | [L.overview-lab] · [Q.neo-key-button] |
| 수치 전환 | 지표 값 갱신 시 숫자 보간과 최종값 표시 | [L.animated-number] |
| 차트 전환 | 기간이나 지표 변경 시 경로 보간, 최초 등장과 구분 | [L.morph-area-chart] |
| 상태 점과 강조 | 현재 데이터 점의 맥동과 알림 표시 | [L.morph-area-chart] · T.index.css |
| 진행 애니메이션 | 미터 채움, 단계 완료 표시와 다음 점 강조 | I.kit · N.kit |
| 목록 등장 순서 | 메시지 헤더, 내용, 답장 영역의 순차 노출 | T.messages |
| 키보드 탐색 | 방향키, Esc, 초점에 따른 검색 결과·차트 정보 노출 | N.index · T.charts · [L.morph-area-chart] |
| 동작 감소 | 모션 감소 설정에서 결과값과 선택 위치 직접 표시 | [L.morph-area-chart] · [L.quilt-shell] · A.index |
| 스크롤 안정성 | 스크롤바 공간 확보, 붙어 있는 헤더와 모서리 | [L.quilt-shell] |
| 비동기 전환 | 초기 스켈레톤, 이전 결과 유지, 탭별 캐시와 최신 선택 | [Q.recommended-posts] |
| 상태 전달 | 목록 갱신 중 표시, 현재 페이지와 선택 여부, 숨김 설명 | [Q.post-list] · [Q.pagination] · [Q.pill-tabs] |

## 추가 탐색 후보

범용 제품과 AI 렌더러를 염두에 둔 가설이다. 로컬 자료에서 아래 묶음 전체를 확인하지 못했다. 각 묶음은 여러 UI를 포함할 수 있다.

| 주제 | 탐색할 UI와 상태 |
| --- | --- |
| 입력 보조 | 자동완성 콤보박스, 다중 선택과 토큰 입력, 최근 검색어 |
| 기간과 범위 | 두 달 범위 달력, 시간대 선택, 범위 슬라이더, 반복 규칙 편집기 |
| 고급 폼 | 주소·전화번호 입력 보조, 조건부 필드, 단계별 임시 저장과 재개 |
| 긴 목록 | 가상 스크롤, 무한 로드, 읽던 위치 복원, 신규 항목 알림 |
| 대용량 데이터 표 | 고정 열과 행, 열 너비·순서 편집, 다중 정렬, 행 선택과 일괄 실행 |
| 계층 데이터 | 트리, 경로 선택기, 분할 패널 너비 조절, 다단계 메뉴 |
| 편집기 | 서식 도구, 멘션, 해시태그, 링크 미리보기, 코드 블록과 첨부 |
| 미디어 | 이미지 확대, 라이트박스, 캐러셀, 크롭, 오디오와 영상 재생 |
| 회복과 동기화 | 오프라인 안내, 재시도, 충돌 해결, 저장 중 이탈과 세션 만료 |
| 권한과 접근 | 접근 제한 페이지, 권한 요청, 초대 수락, 일회용 코드 입력 |
| 온보딩 | 첫 사용 안내, 기능 소개 말풍선, 설정 체크리스트와 예제 데이터 선택 |
| 고급 시각화 | 히트맵, 분산도, 캔들, 주석과 기준선, 구간 확대, 지도와 마커 |
| 언어와 환경 | 긴 번역문, 우측에서 좌측으로 읽는 배치, 고대비, 큰 글자와 인쇄 |
| AI 대화 | 프롬프트 입력, 첨부, 추천 질문, 대화 이력, 분기와 재생성 |
| AI 응답 | 점진적 텍스트 표시, 출처·인용, 코드 복사, 중단과 이어받기 |
| AI 작업 상태 | 작업 단계 목록, 도구 실행 상태, 사용자 확인, 결과 요약과 재실행 |
| 동적 UI 렌더링 | 부분 데이터 자리표시자, 지원하지 않는 요소 대체, 한 블록만 실패했을 때의 복구 |
| 설계 도구 | 토큰 참조 추적, 조합 비교, 컴포넌트 명세 입력과 미리보기, 테마 내보내기 |

[L.activity-feed]: ../apps/web/src/routes/design-system/examples/overview-lab/activity-feed.svelte
[L.animated-number]: ../apps/web/src/routes/design-system/examples/overview-lab/animated-number.svelte
[L.health-ring]: ../apps/web/src/routes/design-system/examples/overview-lab/health-ring.svelte
[L.lab-explorer]: ../apps/web/src/routes/design-system/examples/overview-lab/lab-explorer.svelte
[L.lab-motion]: ../apps/web/src/routes/design-system/examples/overview-lab/lab-motion.ts
[L.morph-area-chart]: ../apps/web/src/routes/design-system/examples/overview-lab/morph-area-chart.svelte
[L.overview-lab]: ../apps/web/src/routes/design-system/examples/overview-lab/+page.svelte
[L.quilt-shell]: ../apps/web/src/routes/design-system/examples/overview-lab/quilt-shell.svelte
[L.rank-bars]: ../apps/web/src/routes/design-system/examples/overview-lab/rank-bars.svelte
[L.selection-marker]: ../apps/web/src/routes/design-system/examples/overview-lab/selection-marker.svelte
[L.sliding-pill]: ../apps/web/src/routes/design-system/examples/overview-lab/sliding-pill.svelte
[L.sparkline]: ../apps/web/src/routes/design-system/examples/overview-lab/sparkline.svelte
[L.store-overview]: ../apps/web/src/routes/design-system/examples/overview-lab/store-overview.svelte
[M.button]: ../apps/admin/src/lib/components/ui/button/button.svelte
[M.card]: ../apps/admin/src/lib/components/ui/card/card.svelte
[M.input]: ../apps/admin/src/lib/components/ui/input/input.svelte
[M.label]: ../apps/admin/src/lib/components/ui/label/label.svelte
[M.login-form]: ../apps/admin/src/lib/components/auth/login-form.svelte
[Q.accordion]: ../apps/web/src/lib/components/ui/accordion/accordion.svelte
[Q.accordion-content]: ../apps/web/src/lib/components/ui/accordion/accordion-content.svelte
[Q.accordion-item]: ../apps/web/src/lib/components/ui/accordion/accordion-item.svelte
[Q.accordion-trigger]: ../apps/web/src/lib/components/ui/accordion/accordion-trigger.svelte
[Q.ai-trend-card]: ../apps/web/src/lib/components/features/recommended/components/ai-trend/ai-trend-card.svelte
[Q.alert]: ../apps/web/src/lib/components/ui/alert/alert.svelte
[Q.avatar]: ../apps/web/src/lib/components/ui/avatar/avatar.svelte
[Q.badge]: ../apps/web/src/lib/components/ui/badge/badge.svelte
[Q.board-preview]: ../apps/web/src/lib/components/design-system/board-preview.svelte
[Q.board-toolbar]: ../apps/web/src/lib/components/community/board-toolbar.svelte
[Q.button]: ../apps/web/src/lib/components/ui/button/button.svelte
[Q.card]: ../apps/web/src/lib/components/ui/card/card.svelte
[Q.card-action]: ../apps/web/src/lib/components/ui/card/card-action.svelte
[Q.card-content]: ../apps/web/src/lib/components/ui/card/card-content.svelte
[Q.card-description]: ../apps/web/src/lib/components/ui/card/card-description.svelte
[Q.card-footer]: ../apps/web/src/lib/components/ui/card/card-footer.svelte
[Q.card-header]: ../apps/web/src/lib/components/ui/card/card-header.svelte
[Q.card-title]: ../apps/web/src/lib/components/ui/card/card-title.svelte
[Q.comment-composer]: ../apps/web/src/lib/components/community/comment-composer.svelte
[Q.comment-preview]: ../apps/web/src/lib/components/design-system/comment-preview.svelte
[Q.comment-thread]: ../apps/web/src/lib/components/community/comment-thread.svelte
[Q.design-system]: ../apps/web/src/routes/design-system/+page.svelte
[Q.detail]: ../apps/web/src/routes/free/[id]/+page.svelte
[Q.economy-post-list]: ../apps/web/src/lib/components/features/economy/components/post-list/economy-post-list.svelte
[Q.economy-tabs]: ../apps/web/src/lib/components/features/economy/economy-tabs.svelte
[Q.economy-tabs-tabs]: ../apps/web/src/lib/components/features/economy/components/tabs/economy-tabs.svelte
[Q.empty-state]: ../apps/web/src/lib/components/ui/empty-state/empty-state.svelte
[Q.example-section]: ../apps/web/src/lib/components/design-system/example-section.svelte
[Q.free]: ../apps/web/src/routes/free/+page.svelte
[Q.gallery-card]: ../apps/web/src/lib/components/features/gallery/components/gallery-card.svelte
[Q.gallery-grid]: ../apps/web/src/lib/components/features/gallery/gallery-grid.svelte
[Q.group-header]: ../apps/web/src/lib/components/features/group/components/header/group-header.svelte
[Q.group-post-list]: ../apps/web/src/lib/components/features/group/components/post-list/group-post-list.svelte
[Q.group-tabs]: ../apps/web/src/lib/components/features/group/group-tabs.svelte
[Q.group-tabs-tabs]: ../apps/web/src/lib/components/features/group/components/tabs/group-tabs.svelte
[Q.header]: ../apps/web/src/lib/components/layout/header.svelte
[Q.headline-rotator]: ../apps/web/src/lib/components/features/recommended/components/ai-trend/headline-rotator.svelte
[Q.home]: ../apps/web/src/routes/+page.svelte
[Q.input]: ../apps/web/src/lib/components/ui/input/input.svelte
[Q.keyword-badges]: ../apps/web/src/lib/components/features/recommended/components/ai-trend/keyword-badges.svelte
[Q.navigation]: ../apps/web/src/lib/components/design-system/navigation.svelte
[Q.neo-key-button]: ../apps/web/src/lib/components/ui/neo-key-button/neo-key-button.svelte
[Q.new-board]: ../apps/web/src/lib/components/features/new-board/new-board.svelte
[Q.news-tabs]: ../apps/web/src/lib/components/features/new-board/components/tabs/news-tabs.svelte
[Q.pagination]: ../apps/web/src/lib/components/ui/pagination/pagination.svelte
[Q.pill-tabs]: ../apps/web/src/lib/components/ui/pill-tabs/pill-tabs.svelte
[Q.post-card]: ../apps/web/src/lib/components/ui/post-card/post-card.svelte
[Q.post-card-list]: ../apps/web/src/lib/components/community/post-card-list.svelte
[Q.post-list]: ../apps/web/src/lib/components/community/post-list.svelte
[Q.rec-list]: ../apps/web/src/lib/components/features/recommended/components/post-list/post-list.svelte
[Q.recommended-header]: ../apps/web/src/lib/components/features/recommended/components/header/recommended-header.svelte
[Q.recommended-posts]: ../apps/web/src/lib/components/features/recommended/recommended-posts.svelte
[Q.recommended-tabs]: ../apps/web/src/lib/components/features/recommended/components/tabs/recommended-tabs.svelte
[Q.routes]: ../apps/web/src/routes/+layout.svelte
[Q.sidebar]: ../apps/web/src/lib/components/layout/sidebar.svelte
[Q.simple-post-list]: ../apps/web/src/lib/components/features/new-board/components/post-list/simple-post-list.svelte
[Q.skeleton]: ../apps/web/src/lib/components/ui/skeleton/skeleton.svelte
[Q.skeleton-loader]: ../apps/web/src/lib/components/features/recommended/components/loading/skeleton-loader.svelte
[Q.specimen]: ../apps/web/src/lib/components/design-system/specimen.svelte
[Q.textarea]: ../apps/web/src/lib/components/ui/textarea/textarea.svelte
[Q.widget-heading]: ../apps/web/src/lib/components/ui/widget-heading/widget-heading.svelte
[W.account-actions]: ../apps/web/src/routes/design-system/examples/overview/account-actions.svelte
[W.activity-list]: ../apps/web/src/lib/components/dashboard/activity-list.svelte
[W.app]: ../apps/web/src/app.css
[W.app-shell]: ../apps/web/src/lib/components/dashboard/app-shell.svelte
[W.comparison-chart]: ../apps/web/src/lib/components/dashboard/comparison-chart.svelte
[W.overview]: ../apps/web/src/routes/design-system/examples/overview/+page.svelte
[W.theme-preview]: ../apps/web/src/lib/components/design-system/theme-preview.svelte
