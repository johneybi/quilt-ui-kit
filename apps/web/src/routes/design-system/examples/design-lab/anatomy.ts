import type { Experiment } from './inventory';

export interface Part {
    label: string;
    selector: string;
    item: string;
    tokens: string[];
}

function part(label: string, selector: string, item: string, ...tokens: string[]): Part {
    return { label, selector, item, tokens };
}

export function anatomy(name: Experiment, variant: number): Part[] {
    switch (name) {
        case '구분선':
            return [
                part('경계', '.rule', '경계와 깊이', '--line'),
                part('금액', 'strong', '수치 표기', '--foreground')
            ];
        case '이미지 프레임':
            return [part('프레임', '.frame', '모서리와 형태'), part('사진', 'img', name)];
        case '건너뛰기 링크':
            return [
                part('링크', '.skip', '텍스트 버튼과 링크', '--ink-blue'),
                part('이동 대상', '.destination', '초점과 선택 표현', '--blue')
            ];
        case '더 보기':
            return [
                part('버튼', '.more', '기본 버튼', '--ink-blue'),
                part('방향 표시', '.more svg', '아이콘 버튼', '--ink-blue')
            ];
        case '텍스트 버튼과 링크':
            return [
                part('명령', '.links button', '기본 버튼', '--foreground'),
                part('이동', '.links a', name, '--ink-blue')
            ];
        case '아이콘 버튼':
        case '아이콘과 상태 점':
            return [
                part('버튼', 'button', '아이콘 버튼', '--foreground', '--wash'),
                part('아이콘', 'svg', '이미지 프레임', '--ink-blue'),
                part('알림', '.dot', '상태 점과 강조', '--destructive')
            ];
        case '여러 줄 입력':
            return [
                part(
                    '입력란',
                    'textarea',
                    name,
                    variant === 2 ? '--muted' : '--background',
                    '--foreground'
                ),
                part('글자 수', 'small', '수치 표기', '--muted-foreground')
            ];
        case '슬라이더':
            return [
                part('범위', 'input', name, '--blue', '--line'),
                part('현재 값', 'output', '수치 표기', '--ink-blue')
            ];
        case '선택 상자':
            return [
                part(
                    '선택 필드',
                    'select',
                    name,
                    ...(variant === 1 ? ['--wash', '--ink-blue'] : ['--line', '--surface-solid'])
                ),
                part('화살표', 'svg', '이미지 프레임', '--muted-foreground')
            ];
        case '체크박스':
            return [
                part('체크 표시', '.box', name, '--blue'),
                part('레이블', '.caption', '서체 위계', '--foreground')
            ];
        case '스위치':
            return [
                part('트랙', '.track', name, '--blue'),
                part('손잡이', '.thumb', '모서리와 형태'),
                part('레이블', 'button > span:first-child', '서체 위계', '--foreground')
            ];
        case '별점 입력':
            return [
                part('평점', 'fieldset', name),
                part('선택 항목', '.score.lit', '초점과 선택 표현'),
                part('점수', 'output', '수치 표기', '--ink-blue')
            ];
        case '아바타':
            return [
                part('작게', '.person:first-child [data-slot=avatar]', name, '--primary'),
                part('기본', '.person:nth-child(2) [data-slot=avatar]', name, '--primary'),
                part('크게', '.person:last-child [data-slot=avatar]', name, '--primary')
            ];
        case '온라인 상태':
            return [
                part('프로필', '[data-slot=avatar]', '아바타'),
                part(
                    '접속 여부',
                    variant === 0 ? '.indicator' : '.status',
                    '상태 점과 강조',
                    '--success',
                    '--muted-foreground'
                )
            ];
        case '조직 마크':
            return [
                part('타일', '.mark', '모서리와 형태', variant === 2 ? '--wash' : '--panel-shadow'),
                part('마크', '.mark img,.mark strong', '브랜드 조합')
            ];
        case '배지':
            return [
                part(
                    '작성자',
                    '[data-role="0"]',
                    name,
                    ['--info', '--foreground', '--primary'][variant]
                ),
                part(
                    '운영진',
                    '[data-role="1"]',
                    name,
                    ['--brand', '--foreground', '--primary'][variant]
                ),
                part(
                    '신규',
                    '[data-role="2"]',
                    name,
                    ['--success', '--foreground', '--primary'][variant]
                )
            ];
        case '상태 필과 태그':
            return [
                part('필', '.pill', '배지', '--tone'),
                part('단계', '[aria-live]', '의미 색상', '--tone')
            ];
        case '강조 영역':
            return [
                part('문장', 'p', '서체 위계', '--foreground'),
                part('강조', 'mark', name, '--ink-blue', '--wash')
            ];
        case '도구 설명':
            return [
                part('도움말', '.help button', '아이콘 버튼', '--foreground'),
                part('아이콘', 'svg', '이미지 프레임'),
                part('설명', '[role=tooltip]:not([hidden])', name, '--overlay-shadow')
            ];
        case '배경 차단막':
            return [
                part('바탕', '.scene', '표면과 투명도', '--surface-solid'),
                part('배경', '.behind', '단락과 장문', '--foreground'),
                part('차단막', '.mask', name),
                part('대화상자', '.dialog', '표면과 투명도', '--overlay-shadow')
            ];
        case '스켈레톤':
            return [
                part('콘텐츠', '.skeleton', name),
                part('자리 표시', '.animate-pulse', '색상 스케일', '--foreground'),
                part('전환', 'button', '기본 버튼', '--line')
            ];
        case '로더':
            return [
                part('로딩 영역', '.loader', name, '--blue'),
                part('표시', '.loader > *', '동작 감소', '--blue'),
                part('전환', 'button', '기본 버튼', '--line')
            ];
        case '진행 막대':
        case '단일 세로 막대':
            return [
                part('트랙', '.meter', name, '--line'),
                part('수치', 'output', '수치 표기', '--foreground'),
                part('채움', '.meter span', '의미 색상', '--blue'),
                part('조절', 'input', '슬라이더', '--blue')
            ];
        case '스파크라인':
            return [
                part('그래프', '.spark', name, '--blue'),
                part('추이선', 'svg path,svg polyline', '차트 전환', '--blue'),
                part('기간', 'button', '기간 탐색', '--line')
            ];
        case '링 지표':
            return [
                part('링', '.ring svg', name, '--line', '--blue'),
                part('달성률', 'output', '수치 표기', '--foreground'),
                part('조절', 'input', '슬라이더', '--blue')
            ];
        case '지표 카드':
        case '표면과 투명도': {
            const surface = name === '표면과 투명도' ? variant : 0;
            const bars = name === '지표 카드' && variant === 1;
            return [
                part(
                    '표면',
                    '.metric',
                    '표면과 투명도',
                    ['--surface-solid', '--surface-panel', '--surface-overlay'][surface],
                    surface === 2 ? '--overlay-shadow' : '--panel-shadow'
                ),
                part('제목', '.metric h3', '서체 위계', '--foreground'),
                part('기간 선택', '.metric label', '기간 탐색', '--muted-foreground'),
                part('수치', '.metric .tabular-nums:not(div)', '수치 표기', '--foreground'),
                part('증감', '.delta', '증감 표시', '--ink-blue', '--wash'),
                part(
                    bars ? '막대' : '추이선',
                    '.plot',
                    bars ? '미니 막대 묶음' : '스파크라인',
                    '--blue'
                ),
                part('날짜', '.metric div.tabular-nums', '시간 표기', '--muted-foreground')
            ];
        }
        case '기본 버튼':
            return [
                part(
                    '버튼',
                    'button',
                    '기본 버튼',
                    ...[
                        ['--brand', '--brand-foreground'],
                        ['--border', '--background'],
                        ['--foreground']
                    ][variant]
                ),
                part('아이콘', 'button svg', '이미지 프레임'),
                part('레이블', 'button span', '서체 위계')
            ];
        case '입체 공감 버튼':
            return [
                part(
                    '누름 영역',
                    'button',
                    '카드·버튼 피드백',
                    ...(variant === 0
                        ? ['--color-background', '--color-border', '--btn-translate']
                        : ['--control-height'])
                ),
                part('하트', 'button svg', '초점과 선택 표현'),
                part('공감 수', 'button .likes', '수치 표기')
            ];
        case '필 탭':
            return [
                part(
                    '그룹',
                    '[role=group],[role=tablist]',
                    '토글 버튼 그룹',
                    ...(variant === 1 ? ['--muted'] : [])
                ),
                part(
                    '선택 항목',
                    '[aria-pressed=true],[aria-selected=true]',
                    '초점과 선택 표현',
                    ...[
                        ['--primary', '--primary-foreground'],
                        ['--foreground'],
                        ['--ink-blue', '--blue']
                    ][variant]
                ),
                part(
                    '다른 항목',
                    '[aria-pressed=false],[aria-selected=false]',
                    '기본 버튼',
                    ...(variant === 2 ? ['--foreground'] : ['--muted-foreground'])
                )
            ];
        case '한 줄 입력':
            return [
                part('레이블', 'label > span:first-child', '서체 위계', '--foreground'),
                part(
                    '입력란',
                    'input',
                    '한 줄 입력',
                    '--field-height',
                    ...(variant === 1 ? ['--muted'] : ['--input'])
                ),
                part('글자 수', 'label > span:last-child', '수치 표기', '--muted-foreground')
            ];
        case '검색 필드':
            return [
                part('검색어', 'input', '한 줄 입력', '--field-height', '--input', '--background'),
                part('검색 아이콘', 'form svg', '이미지 프레임', '--muted-foreground'),
                part('검색 버튼', 'button', '기본 버튼', '--primary', '--primary-foreground'),
                part('결과 수', 'form p', '수치 표기', '--muted-foreground'),
                part('결과 행', 'form a', '텍스트 버튼과 링크')
            ];
        case '접고 펴는 행':
            return [
                part(
                    '행',
                    '[data-slot=accordion-item]',
                    '슬롯형 목록 행',
                    ...[['--border'], ['--card'], ['--muted']][variant]
                ),
                part('질문', '[data-slot=accordion-trigger]', '텍스트 버튼과 링크', '--foreground'),
                part('펼침 표시', 'button svg', '선택 표시 이동', '--muted-foreground'),
                part('답변', '[data-slot=accordion-content]', '단락과 장문')
            ];
        case '촘촘한 텍스트 목록':
            return [
                part(
                    '목록',
                    '[data-slot=post-list]',
                    '촘촘한 텍스트 목록',
                    '--background',
                    '--border'
                ),
                part('게시글 행', 'li a', '슬롯형 목록 행', '--post-row-padding'),
                part('제목', 'li .text-foreground', '긴 텍스트', '--foreground'),
                part('작성 시각', 'time', '시간 표기', '--muted-foreground'),
                part('댓글 수', 'li .bg-info-subtle', '게시글 보조 표시', '--info', '--info-subtle')
            ];
        case '페이지 번호':
            return [
                part('이동 버튼', 'button:not([aria-current])', '기본 버튼'),
                part('현재 페이지', '[aria-current=page],[aria-live=polite]', '수치 표기'),
                part('페이지 선택', 'select', '선택 상자', '--background')
            ];
        default:
            return [
                part('구성 영역', '.study', name, '--foreground', '--line'),
                part(
                    '선택 표시',
                    '.moving>span[aria-hidden]',
                    '선택 표시 이동',
                    '--lab-accent',
                    '--lab-accent-soft'
                ),
                part('상태 점', '.signal', '상태 점과 강조', '--success'),
                part('서랍', '.drawer', '서랍 진입과 이탈', '--surface-solid'),
                part('새 행', '.extra-row', '목록 등장 순서', '--motion-reveal', '--motion-out'),
                part('키캡', 'kbd', '키캡', '--line'),
                part('범례 마커', '[data-marker]', '범례 마커', '--marker'),
                part('프로필', '[data-slot=avatar]', '아바타', '--primary'),
                part('배지', '[data-tag]', '배지', '--foreground'),
                part('제목', 'strong,h4', '서체 위계', '--foreground'),
                part('설명', 'small,p', '단락과 장문', '--muted-foreground'),
                part('값', 'output', '수치 표기', '--ink-blue'),
                part(
                    '입력',
                    'input:not([type=file],[type=range],[type=checkbox])',
                    '한 줄 입력',
                    '--background',
                    '--line'
                ),
                part('수치 조절', 'input[type=range]', '슬라이더', '--blue'),
                part('체크', 'input[type=checkbox]', '체크박스'),
                part('수신', '.bubble:not(.mine)', '말풍선', '--surface-solid'),
                part('발신', '.bubble.mine', '말풍선', '--wash', '--ink-blue'),
                part('알림', '.toast', '토스트', '--foreground', '--background'),
                part('테마 예시', '.demo-theme', '모드 전환', '--line'),
                part('버튼 그룹', '.choices', '토글 버튼 그룹', '--wash'),
                part('증감', '.change', '증감 표시', '--ink-blue', '--destructive'),
                part('표', 'table', '차트 대체 표현', '--line'),
                part('파일', 'input[type=file]', '파일 입력', '--line'),
                part('작성란', 'textarea', '여러 줄 입력', '--background'),
                part('선택', 'select', '선택 상자', '--line'),
                part('동작', 'button', '기본 버튼', '--ink-blue', '--wash'),
                part('링크', 'a', '텍스트 버튼과 링크', '--ink-blue'),
                part('항목', '.row', '슬롯형 목록 행', '--line'),
                part('분리선', 'hr', '구분선', '--line'),
                part('패널', '.sheet', '콘텐츠 카드 구조', '--surface-solid'),
                part('이미지', 'img', '이미지 프레임'),
                part('그래프', '.plot', name, '--blue', '--wash'),
                part('막대', '.meter', '진행 막대', '--blue', '--line'),
                part('기호', 'svg:not(.plot svg)', '아이콘과 상태 점', '--foreground')
            ];
    }
}
