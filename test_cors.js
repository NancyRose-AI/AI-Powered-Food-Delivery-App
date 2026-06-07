const defaultDevOrigins = [
  'http://localhost:5173',
  'http://localhost:5174',
  'http://localhost:5175',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:5174',
  'http://127.0.0.1:5175'
];

const parseOrigins = (value) =>
  (value || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

const getAllowedOrigins = (envCORS_ORIGIN, envFRONTEND_URL) => {
  const configuredOrigins = [
    ...parseOrigins(envCORS_ORIGIN),
    ...parseOrigins(envFRONTEND_URL)
  ];

  return [...new Set([...configuredOrigins, ...defaultDevOrigins])];
};
const allowedOrigins = getAllowedOrigins(undefined, 'http://localhost:5173,http://localhost:5174,http://localhost:5175').map(o => o.replace(/\/$/, ''));

console.log(allowedOrigins);
console.log(allowedOrigins.includes('http://localhost:5175'));
