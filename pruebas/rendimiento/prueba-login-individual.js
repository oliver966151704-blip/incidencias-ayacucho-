import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
    vus: 25,
    duration: '30s',
};

export default function () {
    const respuesta = http.post(
        'http://127.0.0.1:8000/login',
        {
            username: 'prueba.k6@ejemplo.com',
            password: 'PruebaK6_2026',
        }
    );

    check(respuesta, {
        'Login HTTP 200': (r) => r.status === 200,
        'Token generado': (r) => {
            try {
                return Boolean(JSON.parse(r.body).access_token);
            } catch (_) {
                return false;
            }
        },
    });

    sleep(1);
}