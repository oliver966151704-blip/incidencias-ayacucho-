
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
    vus: 500,
    duration: '1m',
    thresholds: {
        http_req_failed: ['rate<0.01'],
        http_req_duration: ['p(95)<1000']
    }
};

export default function () {
    const usuarios = http.get('http://localhost:8000/salud');

    check(usuarios, {
        'Usuarios responde HTTP 200': (r) => r.status === 200
    });

    const incidencias = http.get('http://localhost:8001/salud');

    check(incidencias, {
        'Incidencias responde HTTP 200': (r) => r.status === 200
    });

    sleep(1);
}
