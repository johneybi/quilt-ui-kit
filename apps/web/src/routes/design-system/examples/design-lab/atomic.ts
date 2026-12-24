// 인벤토리 항목을 읽는 관점과 대표 조합 예시. 컴포넌트 구현이나 배치에는 사용하지 않는다.
export const levels = [
    'Foundations',
    'Atoms',
    'Molecules',
    'Organisms',
    'Templates',
    'Pages',
    '미분류'
] as const;
type Level = (typeof levels)[number];

export const meanings: Record<Level, string> = {
    Foundations: '색상·간격·동작 등 여러 화면이 공유하는 규칙',
    Atoms: '개별 조작 또는 표현의 최소 단위',
    Molecules: '한 가지 목적을 수행하는 요소의 조합',
    Organisms: '하나의 기능을 맡는 영역이나 위젯',
    Templates: '콘텐츠를 배치하고 탐색하는 틀',
    Pages: '데이터와 업무 흐름을 담은 화면',
    미분류: '여러 역할을 함께 탐색 중인 후보'
};

interface Analysis {
    roles: Level[];
    parts: string[];
}

const examples: Record<string, Analysis> = {
    '색상 스케일': { roles: ['Foundations'], parts: [] },
    '의미 색상': { roles: ['Foundations'], parts: ['색상 스케일'] },
    '영역별 팔레트': { roles: ['Foundations'], parts: ['색상 스케일', '의미 색상'] },
    '표면과 투명도': { roles: ['Foundations'], parts: ['색상 스케일'] },
    '경계와 깊이': { roles: ['Foundations'], parts: ['색상 스케일'] },
    구분선: { roles: ['Foundations', 'Atoms'], parts: ['경계와 깊이'] },
    '모서리와 형태': { roles: ['Foundations'], parts: [] },
    '여백과 밀도': { roles: ['Foundations'], parts: [] },
    '서체 위계': { roles: ['Foundations'], parts: [] },
    '수치 표기': { roles: ['Foundations'], parts: ['서체 위계'] },
    '시간 표기': { roles: ['Foundations'], parts: ['서체 위계'] },
    '긴 텍스트': { roles: ['Foundations'], parts: ['서체 위계'] },
    '이미지 프레임': { roles: ['Foundations', 'Atoms'], parts: ['모서리와 형태'] },
    '모드 전환': { roles: ['Foundations', 'Molecules'], parts: ['토글 버튼 그룹', '스위치'] },
    '초점과 선택 표현': { roles: ['Foundations'], parts: ['의미 색상'] },
    '브랜드 조합': { roles: ['Molecules'], parts: ['이미지 프레임'] },
    '상단형 셸': { roles: ['Templates'], parts: ['브랜드 조합', '섹션 탭', '계정 메뉴'] },
    '좌측형 셸': { roles: ['Templates'], parts: ['접이식 사이드바', '계층형 메뉴'] },
    '2단 탐색 셸': {
        roles: ['Templates'],
        parts: ['브랜드 조합', '섹션 탭', '접이식 사이드바', '구분선', '스크롤 안정성']
    },
    '커뮤니티 셸': {
        roles: ['Templates', 'Pages'],
        parts: ['스크롤 반응 헤더', '계층형 메뉴', '모바일 탐색 서랍']
    },
    '문서 셸': {
        roles: ['Templates'],
        parts: ['스크롤 반응 헤더', '계층형 메뉴', '건너뛰기 링크']
    },
    '페이지 머리글': { roles: ['Molecules', 'Organisms'], parts: ['서체 위계', '기본 버튼'] },
    '섹션 머리글': { roles: ['Molecules'], parts: ['서체 위계', '더 보기'] },
    '대시보드 그리드': {
        roles: ['Templates'],
        parts: ['여백과 밀도', '지표 카드', '선택형 지표 그룹']
    },
    '위젯 배치 편집': { roles: ['Organisms'], parts: ['기본 버튼', '더보기 메뉴'] },
    '목록과 상세 분할': { roles: ['Templates'], parts: ['슬롯형 목록 행', '행 상세 보기'] },
    '설정 레이아웃': { roles: ['Templates'], parts: ['섹션 탭', '필드 구성', '저장할 변경 표시'] },
    '로그인 분할 화면': { roles: ['Templates'], parts: ['브랜드 조합', '필드 구성'] },
    '콘텐츠 카드 구조': {
        roles: ['Molecules', 'Organisms'],
        parts: ['표면과 투명도', '경계와 깊이', '모서리와 형태', '여백과 밀도']
    },
    '전체 폭 카드': { roles: ['Molecules'], parts: ['콘텐츠 카드 구조', '구분선'] },
    '고정 하단 동작': { roles: ['Molecules', 'Organisms'], parts: ['기본 버튼'] },
    '하단 안내 영역': { roles: ['Molecules'], parts: ['서체 위계'] },
    '반응형 그리드 목록': {
        roles: ['Organisms', 'Templates'],
        parts: ['여백과 밀도', '이미지 카드']
    },
    '건너뛰기 링크': { roles: ['Atoms'], parts: ['텍스트 버튼과 링크', '초점과 선택 표현'] },
    '스크롤 반응 헤더': {
        roles: ['Organisms'],
        parts: ['브랜드 조합', '아이콘 버튼', '계정 메뉴']
    },
    '접이식 사이드바': {
        roles: ['Organisms'],
        parts: ['아이콘 버튼', '계층형 메뉴', '사이드바 전환']
    },
    '계층형 메뉴': { roles: ['Organisms'], parts: ['텍스트 버튼과 링크', '접고 펴는 행'] },
    '모바일 탐색 서랍': {
        roles: ['Organisms'],
        parts: ['계층형 메뉴', '배경 차단막', '서랍 진입과 이탈']
    },
    '전체 메뉴 탐색기': { roles: ['Organisms'], parts: ['텍스트 버튼과 링크', '섹션 머리글'] },
    '섹션 탭': {
        roles: ['Molecules', 'Organisms'],
        parts: ['텍스트 버튼과 링크', '선택 표시 이동']
    },
    '필 탭': { roles: ['Molecules'], parts: ['토글 버튼 그룹', '선택 표시 이동'] },
    '세그먼트 컨트롤': { roles: ['Molecules'], parts: ['토글 버튼 그룹', '선택 표시 이동'] },
    '가로 스크롤 칩': { roles: ['Molecules'], parts: ['상태 필과 태그'] },
    '경로와 복귀': { roles: ['Molecules'], parts: ['텍스트 버튼과 링크'] },
    '페이지 번호': { roles: ['Molecules'], parts: ['기본 버튼', '수치 표기'] },
    '더 보기': { roles: ['Atoms', 'Molecules'], parts: ['텍스트 버튼과 링크'] },
    '문자 인덱스': { roles: ['Molecules'], parts: ['텍스트 버튼과 링크'] },
    '레코드 단계 탐색': {
        roles: ['Molecules', 'Organisms'],
        parts: ['토글 버튼 그룹', '단계별 진행']
    },
    키캡: { roles: ['Atoms'], parts: ['서체 위계', '모서리와 형태'] },
    '범례 마커': { roles: ['Atoms'], parts: ['색상 스케일', '모서리와 형태'] },
    '단축키 안내': { roles: ['Molecules'], parts: ['키캡', '서체 위계'] },
    '계정 메뉴': { roles: ['Molecules'], parts: ['아바타', '팝오버'] },
    '기본 버튼': {
        roles: ['Atoms'],
        parts: ['모서리와 형태', '여백과 밀도', '서체 위계', '초점과 선택 표현', '카드·버튼 피드백']
    },
    '텍스트 버튼과 링크': { roles: ['Atoms'], parts: ['서체 위계', '초점과 선택 표현'] },
    '아이콘 버튼': { roles: ['Atoms'], parts: ['초점과 선택 표현', '카드·버튼 피드백'] },
    '아이콘과 상태 점': { roles: ['Atoms', 'Molecules'], parts: ['아이콘 버튼', '상태 점과 강조'] },
    '입체 공감 버튼': { roles: ['Atoms', 'Molecules'], parts: ['아이콘 버튼', '카드·버튼 피드백'] },
    '토글 버튼 그룹': { roles: ['Molecules'], parts: ['기본 버튼', '초점과 선택 표현'] },
    '더보기 메뉴': { roles: ['Molecules'], parts: ['아이콘 버튼', '팝오버'] },
    '복사 동작': { roles: ['Molecules'], parts: ['아이콘 버튼', '토스트'] },
    '내보내기 동작': { roles: ['Molecules'], parts: ['기본 버튼', '더보기 메뉴'] },
    '즐겨찾기와 플래그': { roles: ['Molecules'], parts: ['아이콘 버튼', '초점과 선택 표현'] },
    '끌어서 이동': { roles: ['Foundations'], parts: ['초점과 선택 표현'] },
    '터치와 대체 이동': { roles: ['Molecules'], parts: ['더보기 메뉴'] },
    '인라인 빠른 추가': { roles: ['Molecules'], parts: ['한 줄 입력', '기본 버튼'] },
    '전체 행과 내부 버튼': { roles: ['Molecules'], parts: ['슬롯형 목록 행', '아이콘 버튼'] },
    '필드 구성': { roles: ['Molecules'], parts: ['서체 위계', '한 줄 입력', '필드 검증'] },
    '한 줄 입력': { roles: ['Atoms'], parts: ['여백과 밀도', '서체 위계', '초점과 선택 표현'] },
    '비밀번호 입력': { roles: ['Molecules'], parts: ['한 줄 입력', '아이콘 버튼'] },
    '분할 입력': { roles: ['Molecules'], parts: ['한 줄 입력'] },
    '여러 줄 입력': { roles: ['Atoms'], parts: ['서체 위계', '초점과 선택 표현'] },
    '검색 필드': { roles: ['Molecules'], parts: ['한 줄 입력', '아이콘 버튼', '기본 버튼'] },
    '금액 입력': { roles: ['Molecules'], parts: ['한 줄 입력', '수치 표기'] },
    '수량 증감기': { roles: ['Molecules'], parts: ['기본 버튼', '수치 표기'] },
    슬라이더: { roles: ['Atoms'], parts: ['초점과 선택 표현'] },
    '날짜·시간 입력': { roles: ['Molecules'], parts: ['한 줄 입력', '시간 표기'] },
    '선택 상자': { roles: ['Atoms', 'Molecules'], parts: ['초점과 선택 표현', '서체 위계'] },
    '단일 선택 그룹': { roles: ['Molecules'], parts: ['초점과 선택 표현'] },
    체크박스: { roles: ['Atoms'], parts: ['초점과 선택 표현'] },
    스위치: { roles: ['Atoms'], parts: ['초점과 선택 표현'] },
    '선택 카드': {
        roles: ['Molecules'],
        parts: ['범례 마커', '콘텐츠 카드 구조', '초점과 선택 표현']
    },
    '담당자 선택': { roles: ['Molecules'], parts: ['아바타', '선택 상자'] },
    '별점 입력': { roles: ['Atoms', 'Molecules'], parts: ['초점과 선택 표현'] },
    '숫자·문자 키패드': { roles: ['Organisms'], parts: ['기본 버튼'] },
    '그룹 약관 동의': { roles: ['Organisms'], parts: ['체크박스', '접고 펴는 행'] },
    '반복 행 편집': { roles: ['Organisms'], parts: ['수량 증감기', '금액 입력', '아이콘 버튼'] },
    '필드 검증': { roles: ['Foundations', 'Molecules'], parts: ['의미 색상', '서체 위계'] },
    '저장할 변경 표시': {
        roles: ['Molecules'],
        parts: ['기본 버튼', '텍스트 버튼과 링크', '인라인 저장 피드백']
    },
    '초안과 최종 제출': { roles: ['Molecules'], parts: ['기본 버튼', '필드 검증'] },
    '파일 입력': { roles: ['Molecules', 'Organisms'], parts: ['기본 버튼', '끌어서 이동'] },
    '통합 검색 팔레트': {
        roles: ['Organisms'],
        parts: ['검색 필드', '단축키 안내', '슬롯형 목록 행', '키보드 탐색']
    },
    '목록 검색 도구막대': { roles: ['Organisms'], parts: ['검색 필드', '정렬 메뉴', '필 탭'] },
    '다중 조건 필터': { roles: ['Organisms'], parts: ['선택 상자', '필터 칩 묶음', '기본 버튼'] },
    '필터 칩 묶음': { roles: ['Molecules'], parts: ['가로 스크롤 칩', '기본 버튼'] },
    '기간 탐색': { roles: ['Molecules'], parts: ['선택 상자', '시간 표기'] },
    '정렬 메뉴': { roles: ['Molecules'], parts: ['선택 상자', '팝오버'] },
    '목록 헤더와 푸터': { roles: ['Molecules'], parts: ['섹션 머리글', '더 보기'] },
    '슬롯형 목록 행': { roles: ['Molecules'], parts: ['서체 위계', '여백과 밀도', '긴 텍스트'] },
    '키와 값 행': { roles: ['Molecules'], parts: ['서체 위계', '긴 텍스트'] },
    '접고 펴는 행': { roles: ['Molecules'], parts: ['구분선', '서체 위계', '초점과 선택 표현'] },
    '촘촘한 텍스트 목록': {
        roles: ['Organisms'],
        parts: ['슬롯형 목록 행', '게시글 보조 표시', '시간 표기', '여백과 밀도']
    },
    '카드형 목록': { roles: ['Organisms'], parts: ['이미지 카드', '시간 표기'] },
    '데이터 표': { roles: ['Organisms'], parts: ['복합 셀', '구분선', '슬롯형 목록 행'] },
    '표 요약 영역': { roles: ['Molecules'], parts: ['키와 값 행', '수치 표기'] },
    '복합 셀': { roles: ['Molecules'], parts: ['아바타', '서체 위계'] },
    '행 상세 보기': { roles: ['Organisms'], parts: ['상세 정보 묶음', '상세 드로워'] },
    '날짜별 피드': { roles: ['Organisms'], parts: ['시간 표기', '슬롯형 목록 행', '아바타'] },
    '그룹 목록': { roles: ['Organisms'], parts: ['섹션 머리글', '접고 펴는 행', '슬롯형 목록 행'] },
    '보기 전환': { roles: ['Molecules'], parts: ['세그먼트 컨트롤'] },
    '순위 목록': { roles: ['Organisms'], parts: ['가로 막대', '수치 표기'] },
    '상세 정보 묶음': { roles: ['Organisms'], parts: ['키와 값 행', '섹션 머리글'] },
    '필터 결과 없음': { roles: ['Molecules'], parts: ['텍스트 버튼과 링크', '서체 위계'] },
    '저장된 검색·보고서 목록': {
        roles: ['Organisms'],
        parts: ['검색 필드', '정렬 메뉴', '더보기 메뉴', '슬롯형 목록 행']
    },
    아바타: { roles: ['Atoms'], parts: ['이미지 프레임'] },
    '아바타 스택': { roles: ['Molecules'], parts: ['아바타'] },
    '온라인 상태': { roles: ['Atoms', 'Molecules'], parts: ['아바타', '상태 점과 강조'] },
    '조직 마크': { roles: ['Atoms'], parts: ['이미지 프레임'] },
    배지: { roles: ['Atoms'], parts: ['의미 색상', '모서리와 형태'] },
    '상태 필과 태그': { roles: ['Atoms', 'Molecules'], parts: ['배지'] },
    '키워드 배지 묶음': { roles: ['Molecules'], parts: ['배지'] },
    '이미지 카드': { roles: ['Molecules'], parts: ['이미지 프레임', '서체 위계'] },
    '단락과 장문': { roles: ['Foundations', 'Molecules'], parts: ['서체 위계', '긴 텍스트'] },
    '강조 영역': { roles: ['Atoms', 'Foundations'], parts: ['의미 색상'] },
    말풍선: { roles: ['Molecules'], parts: ['표면과 투명도', '서체 위계'] },
    '메시지 미리보기': { roles: ['Molecules'], parts: ['아바타', '시간 표기', '긴 텍스트'] },
    '메모 블록': { roles: ['Molecules'], parts: ['여러 줄 입력', '기본 버튼'] },
    '리뷰 항목': {
        roles: ['Molecules', 'Organisms'],
        parts: ['별점 입력', '단락과 장문', '시간 표기']
    },
    '고객 프로필': { roles: ['Molecules', 'Organisms'], parts: ['아바타', '상세 정보 묶음'] },
    '요약 통계 띠': { roles: ['Molecules', 'Organisms'], parts: ['수치 표기', '증감 표시'] },
    팝오버: { roles: ['Molecules'], parts: ['표면과 투명도', '경계와 깊이'] },
    '도구 설명': { roles: ['Atoms', 'Molecules'], parts: ['표면과 투명도', '서체 위계'] },
    '컨텍스트 메뉴': { roles: ['Molecules'], parts: ['팝오버', '텍스트 버튼과 링크', '구분선'] },
    '알림 다이얼로그': { roles: ['Molecules'], parts: ['배경 차단막', '기본 버튼'] },
    '확인 다이얼로그': {
        roles: ['Molecules'],
        parts: ['배경 차단막', '기본 버튼', '텍스트 버튼과 링크']
    },
    '입력 모달': { roles: ['Organisms'], parts: ['배경 차단막', '필드 구성', '기본 버튼'] },
    '상세 드로워': {
        roles: ['Organisms'],
        parts: ['배경 차단막', '아이콘 버튼', '서랍 진입과 이탈']
    },
    바텀시트: { roles: ['Organisms'], parts: ['배경 차단막', '서랍 진입과 이탈'] },
    '배경 차단막': { roles: ['Atoms'], parts: ['색상 스케일'] },
    '인라인 알림': { roles: ['Molecules'], parts: ['의미 색상', '서체 위계'] },
    토스트: { roles: ['Molecules'], parts: ['표면과 투명도', '경계와 깊이', '서체 위계'] },
    '실행 취소 토스트': { roles: ['Molecules'], parts: ['토스트', '텍스트 버튼과 링크'] },
    '알림 센터': { roles: ['Organisms'], parts: ['아이콘과 상태 점', '팝오버', '슬롯형 목록 행'] },
    스켈레톤: { roles: ['Atoms'], parts: ['모서리와 형태'] },
    로더: { roles: ['Atoms'], parts: ['동작 감소'] },
    '진행 막대': { roles: ['Atoms'], parts: ['진행 애니메이션'] },
    '단계별 진행': { roles: ['Molecules'], parts: ['진행 막대', '초점과 선택 표현'] },
    '설명형 단계 목록': { roles: ['Organisms'], parts: ['슬롯형 목록 행', '아이콘 버튼'] },
    '초기 빈 상태': { roles: ['Molecules'], parts: ['서체 위계', '기본 버튼'] },
    '완료 후 빈 상태': { roles: ['Molecules'], parts: ['서체 위계'] },
    '실패와 사라진 항목': { roles: ['Molecules'], parts: ['의미 색상', '서체 위계'] },
    '전체 화면 결과': { roles: ['Templates', 'Pages'], parts: ['페이지 머리글', '고정 하단 동작'] },
    '인라인 저장 피드백': { roles: ['Molecules'], parts: ['의미 색상', '상태 전달'] },
    '지표 카드': {
        roles: ['Molecules', 'Organisms'],
        parts: [
            '콘텐츠 카드 구조',
            '기간 탐색',
            '수치 표기',
            '증감 표시',
            '스파크라인',
            '미니 막대 묶음',
            '수치 전환'
        ]
    },
    '선택형 지표 그룹': { roles: ['Organisms'], parts: ['지표 카드', '선택 표시 이동'] },
    '증감 표시': { roles: ['Molecules'], parts: ['의미 색상', '수치 표기'] },
    스파크라인: { roles: ['Atoms'], parts: ['색상 스케일', '차트 전환'] },
    '미니 막대 묶음': { roles: ['Molecules'], parts: ['단일 세로 막대'] },
    '단일 세로 막대': { roles: ['Atoms', 'Molecules'], parts: ['색상 스케일', '차트 전환'] },
    '비교 막대': { roles: ['Organisms'], parts: ['단일 세로 막대', '수치 표기'] },
    '가로 막대': { roles: ['Molecules'], parts: ['진행 막대', '수치 표기'] },
    '누적 구간 막대': { roles: ['Molecules'], parts: ['범례 마커', '의미 색상', '수치 표기'] },
    '추이선·면적 차트': {
        roles: ['Molecules', 'Organisms'],
        parts: ['스파크라인', '데이터 포인트 탐색', '차트 대체 표현']
    },
    '두 기간 비교': { roles: ['Organisms'], parts: ['추이선·면적 차트', '증감 표시'] },
    '도넛 차트': { roles: ['Molecules'], parts: ['범례 마커', '색상 스케일', '수치 표기'] },
    '링 지표': { roles: ['Atoms', 'Molecules'], parts: ['진행 막대', '수치 표기'] },
    게이지: { roles: ['Molecules'], parts: ['수치 표기', '진행 애니메이션'] },
    '수준 미터': { roles: ['Molecules'], parts: ['진행 막대', '의미 색상'] },
    퍼널: { roles: ['Organisms'], parts: ['가로 막대', '증감 표시'] },
    분포도: { roles: ['Organisms'], parts: ['별점 입력', '가로 막대'] },
    '예측 구간': { roles: ['Molecules'], parts: ['수치 표기', '증감 표시'] },
    '목표 대비 실적': { roles: ['Molecules'], parts: ['가로 막대', '아바타'] },
    '데이터 포인트 탐색': {
        roles: ['Molecules'],
        parts: ['키캡', '도구 설명', '수치 표기', '키보드 탐색']
    },
    '차트 대체 표현': { roles: ['Molecules'], parts: ['서체 위계', '수치 표기'] },
    '지표와 상세 표 연결': { roles: ['Organisms'], parts: ['추이선·면적 차트', '데이터 표'] },
    '보고서 구성기': {
        roles: ['Organisms', 'Pages'],
        parts: ['선택 상자', '단일 선택 그룹', '기간 탐색', '지표와 상세 표 연결']
    },
    '저장한 보고서': { roles: ['Organisms'], parts: ['저장된 검색·보고서 목록', '복사 동작'] },
    '피드 조합': {
        roles: ['Templates', 'Pages'],
        parts: ['추천 글 위젯', '새 소식 모듈', '알뜰구매 모듈', '소모임 추천', '갤러리 위젯']
    },
    '추천 글 위젯': {
        roles: ['Organisms'],
        parts: ['섹션 머리글', '필 탭', '추천 수 행', '스켈레톤', '비동기 전환']
    },
    '추천 수 행': { roles: ['Molecules'], parts: ['배지', '텍스트 버튼과 링크'] },
    '트렌드 요약 카드': {
        roles: ['Organisms'],
        parts: ['키워드 배지 묶음', '요약 통계 띠', '진행 막대', '헤드라인 순환']
    },
    '헤드라인 순환': { roles: ['Molecules'], parts: ['서체 위계', '동작 감소'] },
    '새 소식 모듈': { roles: ['Organisms'], parts: ['섹션 머리글', '필 탭', '촘촘한 텍스트 목록'] },
    '알뜰구매 모듈': {
        roles: ['Organisms'],
        parts: ['섹션 머리글', '필 탭', '촘촘한 텍스트 목록']
    },
    '소모임 추천': { roles: ['Organisms'], parts: ['섹션 머리글', '필 탭', '촘촘한 텍스트 목록'] },
    '갤러리 위젯': { roles: ['Organisms'], parts: ['반응형 그리드 목록', '섹션 머리글'] },
    '게시판 도구': { roles: ['Organisms'], parts: ['목록 검색 도구막대'] },
    '게시판 보기 비교': {
        roles: ['Organisms'],
        parts: ['촘촘한 텍스트 목록', '카드형 목록', '스켈레톤', '초기 빈 상태']
    },
    '게시글 보조 표시': { roles: ['Molecules'], parts: ['배지', '수치 표기'] },
    '게시판 목록과 이동': {
        roles: ['Pages'],
        parts: ['커뮤니티 셸', '게시판 도구', '게시판 보기 비교', '페이지 번호']
    },
    '게시글 헤더': { roles: ['Organisms'], parts: ['상태 필과 태그', '아바타', '시간 표기'] },
    '게시글 읽기': {
        roles: ['Pages'],
        parts: [
            '커뮤니티 셸',
            '경로와 복귀',
            '게시글 헤더',
            '단락과 장문',
            '이미지 프레임',
            '댓글 스레드'
        ]
    },
    '댓글 스레드': {
        roles: ['Organisms'],
        parts: ['아바타', '삭제 댓글 자리', '답글 작성', '댓글 반응']
    },
    '삭제 댓글 자리': { roles: ['Molecules'], parts: ['서체 위계'] },
    '답글 작성': {
        roles: ['Molecules'],
        parts: ['여러 줄 입력', '기본 버튼', '텍스트 버튼과 링크']
    },
    '댓글 반응': { roles: ['Molecules'], parts: ['아이콘 버튼', '수치 표기'] },
    '댓글 예제': { roles: ['Organisms'], parts: ['댓글 스레드', '인라인 저장 피드백'] },
    '문서 표본': { roles: ['Organisms'], parts: ['접고 펴는 행', '서체 위계'] },
    '테마 실험 표본': {
        roles: ['Organisms'],
        parts: ['선택 상자', '콘텐츠 카드 구조', '정렬 메뉴']
    },
    '시안 비교 도구': {
        roles: ['Organisms'],
        parts: ['세그먼트 컨트롤', '모드 전환', '아이콘 버튼']
    },
    '색상 견본': { roles: ['Molecules'], parts: ['범례 마커', '색상 스케일', '서체 위계'] },
    '칸반 보드': {
        roles: ['Organisms', 'Templates'],
        parts: ['섹션 머리글', '끌어서 이동', '터치와 대체 이동', '초기 빈 상태']
    },
    '영업 기회 카드': {
        roles: ['Molecules'],
        parts: ['콘텐츠 카드 구조', '수치 표기', '더보기 메뉴', '아바타']
    },
    '상실 처리 영역': { roles: ['Molecules'], parts: ['끌어서 이동', '의미 색상'] },
    '할 일 목록': { roles: ['Organisms'], parts: ['체크박스', '시간 표기', '상태 필과 태그'] },
    '할 일 상세 편집': {
        roles: ['Organisms'],
        parts: ['상세 드로워', '한 줄 입력', '날짜·시간 입력', '담당자 선택']
    },
    '업무 보드': {
        roles: ['Organisms', 'Pages'],
        parts: ['칸반 보드', '담당자 선택', '할 일 목록']
    },
    '일간 업무함': {
        roles: ['Pages'],
        parts: ['필 탭', '그룹 목록', '할 일 목록', '완료 후 빈 상태']
    },
    '주간 일정 띠': { roles: ['Organisms'], parts: ['토글 버튼 그룹', '시간 표기', '아이콘 버튼'] },
    '월 달력': { roles: ['Organisms'], parts: ['토글 버튼 그룹', '시간 표기', '상태 필과 태그'] },
    '일정 목록': { roles: ['Organisms'], parts: ['날짜별 피드', '시간 표기'] },
    '일정 작성': { roles: ['Organisms'], parts: ['입력 모달', '날짜·시간 입력', '선택 상자'] },
    '활동 기록 작성': { roles: ['Organisms'], parts: ['입력 모달', '선택 상자', '여러 줄 입력'] },
    '활동 타임라인': { roles: ['Organisms'], parts: ['날짜별 피드', '상태 필과 태그'] },
    '프로젝트 요약': {
        roles: ['Organisms', 'Pages'],
        parts: ['아바타 스택', '상세 정보 묶음', '할 일 목록', '예산 추적']
    },
    '마일스톤 편집': {
        roles: ['Organisms'],
        parts: ['날짜·시간 입력', '아이콘 버튼', '필드 검증']
    },
    '예산 추적': { roles: ['Organisms'], parts: ['단일 세로 막대', '금액 입력'] },
    '팀 명단': {
        roles: ['Organisms', 'Pages'],
        parts: ['아바타 스택', '목표 대비 실적', '온라인 상태', '목록 검색 도구막대']
    },
    '팀원 초대': { roles: ['Organisms'], parts: ['입력 모달', '선택 상자', '한 줄 입력'] },
    '역할·권한 비교': { roles: ['Organisms'], parts: ['데이터 표', '상태 필과 태그'] },
    '고객 디렉터리': {
        roles: ['Organisms', 'Pages'],
        parts: ['목록 검색 도구막대', '다중 조건 필터', '데이터 표', '행 상세 보기']
    },
    '연락처 주소록': {
        roles: ['Organisms', 'Pages'],
        parts: ['문자 인덱스', '검색 필드', '고객 프로필']
    },
    '기업 계정 상세': {
        roles: ['Pages'],
        parts: ['상세 정보 묶음', '활동 타임라인', '고객 프로필']
    },
    '리드 레코드': {
        roles: ['Pages'],
        parts: ['레코드 단계 탐색', '상세 정보 묶음', '활동 타임라인']
    },
    '중복 검토와 병합': { roles: ['Organisms'], parts: ['데이터 표', '확인 다이얼로그'] },
    '시장 탐색 카드': {
        roles: ['Organisms'],
        parts: ['콘텐츠 카드 구조', '스파크라인', '증감 표시']
    },
    '캠페인 운영': { roles: ['Organisms', 'Pages'], parts: ['필터 칩 묶음', '퍼널', '수준 미터'] },
    '영업 예측': { roles: ['Organisms'], parts: ['예측 구간', '요약 통계 띠'] },
    '받은 편지함': {
        roles: ['Organisms', 'Pages'],
        parts: ['목록과 상세 분할', '검색 필드', '메시지 미리보기', '메시지 스레드']
    },
    '메시지 스레드': {
        roles: ['Organisms'],
        parts: ['말풍선', '여러 줄 입력', '기본 버튼', '보관함 이동']
    },
    '보관함 이동': { roles: ['Molecules'], parts: ['더보기 메뉴', '토스트'] },
    '리뷰 관리': {
        roles: ['Organisms', 'Pages'],
        parts: ['다중 조건 필터', '분포도', '리뷰 항목', '공개 답변 작성']
    },
    '공개 답변 작성': { roles: ['Molecules'], parts: ['여러 줄 입력', '기본 버튼'] },
    '도움말 탐색': {
        roles: ['Organisms', 'Pages'],
        parts: ['검색 필드', '접고 펴는 행', '문서 만족도']
    },
    '문서 만족도': { roles: ['Molecules'], parts: ['토글 버튼 그룹', '인라인 저장 피드백'] },
    '문의 작성': {
        roles: ['Organisms'],
        parts: ['필드 구성', '여러 줄 입력', '선택 상자', '기본 버튼']
    },
    '파일 브라우저': {
        roles: ['Organisms', 'Pages'],
        parts: [
            '검색 필드',
            '파일 입력',
            '다중 조건 필터',
            '업로드 대기열',
            '파일 상세',
            '저장 용량 요약'
        ]
    },
    '업로드 대기열': { roles: ['Organisms'], parts: ['슬롯형 목록 행', '진행 막대'] },
    '파일 상세': { roles: ['Organisms'], parts: ['상세 드로워', '상세 정보 묶음', '파일 명령'] },
    '파일 명령': { roles: ['Molecules'], parts: ['더보기 메뉴', '확인 다이얼로그'] },
    '저장 용량 요약': { roles: ['Molecules'], parts: ['수준 미터', '수치 표기'] },
    '주문·환불 피드': { roles: ['Organisms'], parts: ['접고 펴는 행', '수치 표기', '시간 표기'] },
    '스토어 정산 요약': {
        roles: ['Molecules'],
        parts: ['콘텐츠 카드 구조', '수치 표기', '시간 표기']
    },
    '상품 성과': { roles: ['Organisms'], parts: ['순위 목록', '수치 표기'] },
    '재고 비교': { roles: ['Organisms'], parts: ['데이터 표', '수준 미터'] },
    '구독과 고객군': {
        roles: ['Organisms'],
        parts: ['슬롯형 목록 행', '상태 필과 태그', '시간 표기']
    },
    '견적 보드': {
        roles: ['Organisms', 'Pages'],
        parts: ['칸반 보드', '보기 전환', '요약 통계 띠']
    },
    '청구서 작성': {
        roles: ['Organisms', 'Pages'],
        parts: ['반복 행 편집', '날짜·시간 입력', '초안과 최종 제출', '표 요약 영역']
    },
    '청구서 상세': {
        roles: ['Organisms', 'Pages'],
        parts: ['상세 정보 묶음', '데이터 표', '표 요약 영역', '더보기 메뉴']
    },
    '수금 현황': { roles: ['Organisms'], parts: ['요약 통계 띠', '누적 구간 막대'] },
    '연체 구간 분석': { roles: ['Organisms'], parts: ['누적 구간 막대', '데이터 표'] },
    '수금 알림 관리': { roles: ['Organisms'], parts: ['필 탭', '데이터 표'] },
    '결제 내역': {
        roles: ['Organisms', 'Pages'],
        parts: ['다중 조건 필터', '데이터 표', '표 요약 영역']
    },
    '지급과 계좌': { roles: ['Organisms'], parts: ['상세 정보 묶음', '수치 표기'] },
    '반복 청구': { roles: ['Organisms'], parts: ['요약 통계 띠', '일정 목록', '스위치'] },
    '결제 링크 목록': {
        roles: ['Organisms'],
        parts: ['복사 동작', '콘텐츠 카드 구조', '요약 통계 띠']
    },
    '결제 미리보기': {
        roles: ['Organisms', 'Pages'],
        parts: ['상세 정보 묶음', '단일 선택 그룹', '고정 하단 동작']
    },
    '승인 요청함': {
        roles: ['Organisms', 'Pages'],
        parts: ['콘텐츠 카드 구조', '그룹 목록', '토글 버튼 그룹']
    },
    '결정 이력': { roles: ['Organisms'], parts: ['데이터 표', '다중 조건 필터', '필터 결과 없음'] },
    '세금 요약': {
        roles: ['Organisms', 'Pages'],
        parts: ['접고 펴는 행', '키와 값 행', '요약 통계 띠']
    },
    '관리자 로그인': {
        roles: ['Pages'],
        parts: ['로그인 분할 화면', '필드 구성', '비밀번호 입력', '기본 버튼']
    },
    '프로필 설정': {
        roles: ['Organisms', 'Pages'],
        parts: ['설정 레이아웃', '필드 구성', '고객 프로필']
    },
    '조직 설정': {
        roles: ['Organisms', 'Pages'],
        parts: ['설정 레이아웃', '필드 구성', '선택 상자']
    },
    '영업 단계 설정': { roles: ['Organisms', 'Pages'], parts: ['설정 레이아웃', '키와 값 행'] },
    '알림 설정': {
        roles: ['Organisms', 'Pages'],
        parts: ['설정 레이아웃', '스위치', '슬롯형 목록 행']
    },
    '외관 설정': {
        roles: ['Organisms', 'Pages'],
        parts: ['설정 레이아웃', '모드 전환', '선택 카드', '설정 미리보기']
    },
    '설정 미리보기': { roles: ['Organisms'], parts: ['검색 필드', '기본 버튼', '배지'] },
    '기본값 복원': { roles: ['Molecules'], parts: ['확인 다이얼로그'] },
    '초기 진입 순서': { roles: ['Foundations'], parts: ['동작 감소'] },
    '화면 전환': { roles: ['Foundations'], parts: ['동작 감소'] },
    '탭 전환': { roles: ['Foundations'], parts: ['동작 감소'] },
    '선택 표시 이동': { roles: ['Foundations'], parts: ['동작 감소'] },
    '사이드바 전환': { roles: ['Foundations'], parts: ['동작 감소'] },
    '서랍 진입과 이탈': { roles: ['Foundations'], parts: ['동작 감소'] },
    '카드·버튼 피드백': { roles: ['Foundations'], parts: ['동작 감소'] },
    '수치 전환': { roles: ['Foundations'], parts: ['수치 표기', '동작 감소'] },
    '차트 전환': { roles: ['Foundations'], parts: ['동작 감소'] },
    '상태 점과 강조': { roles: ['Foundations'], parts: ['의미 색상', '동작 감소'] },
    '진행 애니메이션': { roles: ['Foundations'], parts: ['동작 감소'] },
    '목록 등장 순서': { roles: ['Foundations'], parts: ['동작 감소'] },
    '키보드 탐색': { roles: ['Foundations'], parts: ['초점과 선택 표현'] },
    '동작 감소': { roles: ['Foundations'], parts: [] },
    '스크롤 안정성': { roles: ['Foundations'], parts: [] },
    '비동기 전환': { roles: ['Foundations'], parts: ['상태 전달'] },
    '상태 전달': { roles: ['Foundations'], parts: [] },
    '입력 보조': { roles: [], parts: ['한 줄 입력', '상태 필과 태그'] },
    '기간과 범위': { roles: [], parts: ['월 달력', '슬라이더'] },
    '고급 폼': { roles: [], parts: ['필드 구성', '필드 검증', '초안과 최종 제출'] },
    '긴 목록': { roles: [], parts: ['촘촘한 텍스트 목록', '더 보기'] },
    '대용량 데이터 표': { roles: [], parts: ['데이터 표', '체크박스'] },
    '계층 데이터': { roles: [], parts: ['계층형 메뉴', '경로와 복귀'] },
    편집기: { roles: [], parts: ['여러 줄 입력', '파일 입력'] },
    미디어: { roles: [], parts: ['이미지 프레임', '아이콘 버튼'] },
    '회복과 동기화': { roles: [], parts: ['인라인 알림', '기본 버튼'] },
    '권한과 접근': { roles: [], parts: ['전체 화면 결과'] },
    온보딩: { roles: [], parts: ['도구 설명', '설명형 단계 목록'] },
    '고급 시각화': { roles: [], parts: ['데이터 포인트 탐색', '차트 대체 표현'] },
    '언어와 환경': { roles: [], parts: ['서체 위계', '긴 텍스트'] },
    'AI 대화': { roles: [], parts: ['말풍선', '여러 줄 입력'] },
    'AI 응답': { roles: [], parts: ['단락과 장문', '복사 동작'] },
    'AI 작업 상태': { roles: [], parts: ['단계별 진행', '확인 다이얼로그'] },
    '동적 UI 렌더링': { roles: [], parts: ['스켈레톤', '실패와 사라진 항목'] },
    '설계 도구': { roles: [], parts: ['색상 견본', '테마 실험 표본'] }
};

export function analysisFor(name: string) {
    const example = examples[name];
    const roles: Level[] = example?.roles.length ? example.roles : ['미분류'];
    return { roles, parts: example?.parts ?? [] };
}
