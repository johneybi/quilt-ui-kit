// 디자인시스템은 백엔드 없이 서버 렌더링할 수 있습니다.
export const ssr = import.meta.env.MODE !== 'pages';
