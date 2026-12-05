const fs = require('fs');

const f1 = 'apps/backend/src/middlewares/errorHandler.ts';
let c1 = fs.readFileSync(f1, 'utf8');
c1 = c1.replace(/_req/g, 'req').replace(/_next/g, 'next');
fs.writeFileSync(f1, c1);

const f2 = 'apps/backend/server.ts';
let c2 = fs.readFileSync(f2, 'utf8');
c2 = c2.replace(/_req/g, 'req');
fs.writeFileSync(f2, c2);

