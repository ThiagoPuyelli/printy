# Modelo de datos: usuarios, negocios y sucursales

El diagrama visual está disponible como [SVG](database-erd.svg) y se muestra debajo. Refleja los modelos SQLAlchemy implementados. No se generaron migraciones.

![Diagrama entidad-relación de Printy](database-erd.svg)

```mermaid
erDiagram
    USERS {
        UUID id PK
        VARCHAR email UK
        VARCHAR full_name
        VARCHAR phone
        VARCHAR password_hash
        ENUM role "customer | administrator"
        BOOLEAN is_active
        INTEGER token_version
        DATETIME created_at
        DATETIME updated_at
    }

    BUSINESSES {
        UUID id PK
        VARCHAR name
        VARCHAR description
        VARCHAR email
        VARCHAR phone
        UUID created_by_user_id FK
        BOOLEAN is_active
        DATETIME created_at
        DATETIME updated_at
    }

    BRANCHES {
        UUID id PK
        UUID business_id FK
        VARCHAR name
        VARCHAR address
        VARCHAR city
        VARCHAR province
        VARCHAR phone
        BOOLEAN is_active
        DATETIME created_at
        DATETIME updated_at
    }

    BUSINESS_MEMBERSHIPS {
        UUID id PK
        UUID business_id FK
        UUID user_id FK
        ENUM role "owner | manager"
        DATETIME created_at
    }

    BRANCH_ASSIGNMENTS {
        UUID id PK
        UUID membership_id FK
        UUID branch_id FK
        DATETIME created_at
    }

    USERS ||--o{ BUSINESSES : "created_by_user_id"
    USERS ||--o{ BUSINESS_MEMBERSHIPS : "user_id"
    BUSINESSES ||--o{ BRANCHES : "business_id"
    BUSINESSES ||--o{ BUSINESS_MEMBERSHIPS : "business_id"
    BUSINESS_MEMBERSHIPS ||--o{ BRANCH_ASSIGNMENTS : "membership_id"
    BRANCHES ||--o{ BRANCH_ASSIGNMENTS : "branch_id"
```

## Reglas representadas

- El registro crea una cuenta con rol base `customer`. El rol `administrator` queda reservado para administración global.
- `branches.business_id` es la relación directa que hace que cada sucursal pertenezca a un negocio. Un negocio puede tener cero o muchas sucursales; cada sucursal pertenece a exactamente un negocio.
- Al crear un negocio, la aplicación crea también, en la misma transacción, una membresía `owner` para quien lo creó. La FK por sí sola no obliga a que todo negocio tenga una membresía.
- `business_memberships` permite que una cuenta sea dueña de varios negocios y encargada de otros sin cambiar su rol global.
- Los encargados reciben una o más asignaciones en `branch_assignments`; la aplicación exige al menos una sucursal activa del mismo negocio.
- El dueño tiene acceso a todas las sucursales de su negocio. El encargado consulta solo las sucursales vinculadas a su membresía.
- La pareja `(business_id, user_id)` es única en membresías y `(membership_id, branch_id)` es única en asignaciones.
- Las rutas de encargados no permiten convertir una membresía en dueño. La creación del negocio establece al primer dueño.
- Que una sucursal corresponda al mismo negocio que la membresía se valida en el servicio, ya que las dos referencias de `branch_assignments` apuntan a entidades distintas.
- Las cardinalidades del diagrama reflejan las claves foráneas; reglas adicionales que ejecuta el servicio están explicadas aquí y no se presentan como restricciones SQL.
