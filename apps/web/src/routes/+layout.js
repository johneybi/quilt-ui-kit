// 개발: CSR, 배포: SSR (.env 파일에서 제어)
const pages = import.meta.env.MODE === 'pages';
export const ssr = !pages && import.meta.env.PUBLIC_SSR === 'true';
export const prerender = pages ? 'auto' : false;
export const trailingSlash = pages ? 'always' : 'never';
