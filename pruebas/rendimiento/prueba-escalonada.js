import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
    stages: [
        { duration: '15s', target: 50 },
        { duration: '15s', target: 100 },
        { duration: '15s', target: 200 },
        { duration: '15s', target: 300 },
        { duration: '30s', target: 300 },
        { duration: '15s', target: 0 },
    ],
    thresholds: {
        http_req_failed: ['rate<0.01'],
        http_req_duration: ['p(95)<1000'],
    },
};

export default function () {
    const usuarios = http.get('http://127.0.0.1:8000/salud');
    check(usuarios, {
        'Usuarios responde HTTP 200': (r) => r.status === 200,
    });

    const incidencias = http.get('http://127.0.0.1:8001/salud');
    check(incidencias, {
        'Incidencias responde HTTP 200': (r) => r.status === 200,
    });

    sleep(1);
}