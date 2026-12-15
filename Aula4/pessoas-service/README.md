# pessoas-service

Microserviço de pessoas com Spring Boot 3, Spring Web, Spring Data JPA e H2 (em memória).

## Requisitos
- Java 17+
- Maven 3.9+

## Executar
    mvn spring-boot:run

API em http://localhost:8080/pessoas · Console do banco em http://localhost:8080/h2-console
(JDBC URL: `jdbc:h2:mem:pessoasdb`, usuário `sa`, senha vazia)

## Endpoints
| Método | URL            | Descrição        | Sucesso        |
|--------|----------------|------------------|----------------|
| GET    | /pessoas       | Lista todas      | 200            |
| GET    | /pessoas/{id}  | Busca por id     | 200 / 404      |
| POST   | /pessoas       | Cria             | 201 / 400 / 409|
| PUT    | /pessoas/{id}  | Atualiza         | 200 / 404 / 409|
| DELETE | /pessoas/{id}  | Remove           | 204 / 404      |

Exemplos prontos em `requests.http`.

## Frontend React
O frontend fica na pasta `frontend/` (React + TypeScript + Vite).

### Requisitos
- Node.js 18+

### Executar
    cd frontend
    npm install
    npm run dev

Acesse em http://localhost:5173 (as requisições para `/pessoas` são encaminhadas automaticamente via proxy para `http://localhost:8080`).
