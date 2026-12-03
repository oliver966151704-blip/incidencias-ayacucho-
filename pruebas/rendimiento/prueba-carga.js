
import http from 'k6/http';
import { check, sleep } from 'k6';

// Parámetros configurables desde PowerShell
const VUS = parseInt(__ENV.VUS || '10', 10);
const DURATION = __ENV.DURATION || '1m';

export const options = {
    vus: VUS,
    duration: DURATION,

    thresholds: {
        http_req_failed: ['rate<0.01'],
        http_req_duration: ['p(95)<1000']
    }
};

export default function () {

    // Prueba del microservicio de usuarios
    const usuarios = http.get(
        'http://localhost:8000/salud',
        { tags: { servicio: 'usuarios' } }
    );

    check(usuarios, {
        'Usuarios responde HTTP 200': (r) => r.status === 200
    });

    // Prueba del microservicio de incidencias
    const incidencias = http.get(
        'http://localhost:8001/salud',
        { tags: { servicio: 'incidencias' } }
    );

    check(incidencias, {
        'Incidencias responde HTTP 200': (r) => r.status === 200
    });

    sleep(1);
}
