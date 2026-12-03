
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
    stages: [
        { duration: '15s', target: 10 },
        { duration: '15s', target: 25 },
        { duration: '15s', target: 50 },
        { duration: '30s', target: 50 },
        { duration: '15s', target: 0 },
    ],
    thresholds: {
        http_req_failed: ['rate<0.01'],
        http_req_duration: ['p(95)<1000'],
        'http_req_duration{endpoint:login}': ['p(95)<1000'],
        'http_req_duration{endpoint:perfil}': ['p(95)<1000'],
    },
};

const CORREO = 'prueba.k6@ejemplo.com';
const PASSWORD = 'PruebaK6_2026';

export default function () {

    // 1. Inicio de sesión
    const login = http.post(
        'http://127.0.0.1:8000/login',
        {
            username: CORREO,
            password: PASSWORD,
        },
        {
            tags: { endpoint: 'login' }
        }
    );

    const loginCorrecto = check(login, {
        'Login responde HTTP 200': (r) => r.status === 200,
        'Login devuelve token': (r) => {
            try {
                return Boolean(JSON.parse(r.body).access_token);
            } catch (_) {
                return false;
            }
        },
    });

    if (!loginCorrecto) {
        return;
    }

    const token = JSON.parse(login.body).access_token;

    // 2. Consulta del perfil autenticado
    const perfil = http.get(
        'http://127.0.0.1:8000/usuarios/perfil',
        {
            headers: {
                Authorization: `Bearer ${token}`,
            },
            tags: { endpoint: 'perfil' }
        }
    );

    check(perfil, {
        'Perfil responde HTTP 200': (r) => r.status === 200,
        'Perfil devuelve usuario': (r) => {
            try {
                return JSON.parse(r.body).usuario !== undefined;
            } catch (_) {
                return false;
            }
        },
    });

    sleep(1);
}
