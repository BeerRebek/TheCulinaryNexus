# Restaurant CRM & POS: Architectural Specification

This document outlines the complete full-stack architecture and the relational database schema driving the Restaurant CRM platform.

## 1. High-Level Architecture Overview

This project is built using a decoupled **Monolithic Backend / SPA Frontend** pattern, optimized for low-latency point-of-sale environments.

```mermaid
graph TD
    subgraph Frontend [React 19 + Vite]
        UI[React UI Components]
        SC[Zustand Stores - State Management]
        API[API Service Layer - api.ts]
        
        UI -->|Subscribes & Dispatches| SC
        SC -->|Fetch & Mutate| API
    end

    subgraph Transport
        API -->|HTTP REST API| EXP[Express.js Server]
    end

    subgraph Backend [Node.js Environment]
        EXP --> RM[Route Controllers]
        RM --> RP[Repositories Module]
        
        RP -->|SQL Queries| DB[(SQLite Database)]
    end
```

### Key Architectural Decisions
- **Aggressive Optimistic Rendering**: The frontend uses `Zustand` to immediately reflect POS mutations (like dragging a table or taking an order) instantly in memory, drastically reducing UI latency for waiters.
- **Micro-Repositories**: The backend abstracts SQL queries out of route controllers into distinct Repository modules (e.g., `inventoryRepository.js`, `orderRepository.js`, `settingsRepository.js`).
- **Global Time-Travel Sync**: Both frontend analytical dashboards and the backend SQLite queries explicitly share synchronous boundary variables (`startDate` and `endDate`) ensuring zero-drift across timezone layers.

---

## 2. Database Schema (Entity-Relationship Diagram)

The backbone of the CRM runs on a highly interrelated **SQLite3 Database** (`database.sqlite`). It enforces strict cascading structures between POS Operations, Accounting, and Inventory nodes.

```mermaid
erDiagram
    ROLES {
        string id PK
        string name
    }
    
    USERS {
        string id PK
        string username
        string password_hash
        string role_id FK
        boolean is_active
        string name
    }
    
    CATEGORIES {
        string id PK
        string name
    }
    
    MENU_ITEMS {
        string id PK
        string category_id FK
        string name
        float price
        string type
        boolean is_available
    }
    
    TABLES {
        string id PK
        string name
        string status
        int capacity
        int guests_count
        string area
        float pos_x
        float pos_y
    }
    
    RESERVATIONS {
        string id PK
        string name
        string phone
        string time
        int party_size
        string status
        string notes
        string table_id FK "nullable"
    }
    
    ORDERS {
        string id PK
        string display_id
        string order_type
        string status
        string table_id FK "nullable"
        string waiter_id FK "nullable"
        float subtotal
        float tax_total
        float cgst_total
        float sgst_total
        float grand_total
        datetime placed_at
        datetime updated_at
        boolean is_held
        boolean is_priority
    }
    
    ORDER_ITEMS {
        string id PK
        string order_id FK
        string menu_item_id FK
        int quantity
        string notes
    }
    
    INVENTORY_ITEMS {
        string id PK
        string name
        string category
        string unit
        float quantity
        float par_level
        float unit_cost
    }
    
    INVENTORY_LOGS {
        string id PK
        string item_id FK
        string type
        float qty
        string note
        datetime timestamp
    }
    
    WAITLIST {
        string id PK
        string name
        string phone
        int party_size
        int quoted_time
        datetime arrived_at
    }

    SETTINGS {
        string id PK
        string currency_symbol
        float tax_rate
        string low_stock_mode
        int low_stock_percentage
        string timezone
        string gst_category
        datetime updated_at
    }

    %% Relationships
    ROLES ||--o{ USERS : "Defines permissions for"
    USERS ||--o{ ORDERS : "Waiters handle"
    CATEGORIES ||--o{ MENU_ITEMS : "Categorizes"
    TABLES ||--o{ RESERVATIONS : "Can hold"
    TABLES ||--o{ ORDERS : "Can hold"
    ORDERS ||--|{ ORDER_ITEMS : "Contains"
    MENU_ITEMS ||--o{ ORDER_ITEMS : "Is ordered as"
    INVENTORY_ITEMS ||--o{ INVENTORY_LOGS : "Has histories of"

```

### Sub-System Breakdowns

#### Security & Access Control
- `roles` combined with `users` drives the newly built Authentication engine. The `role_id` explicitly prevents cross-boundary pollution (e.g., Staff cannot access Settings).

#### Point of Sale Pipeline
- A standard transaction begins when a waiter (tracked via `waiter_id` in `orders`) opens an order on a physical coordinate linked to `tables`.
- The Cartesian coordinates (`pos_x`, `pos_y`) stored within `tables` natively bind to the Frontend's aggressive Floor Plan mapping engine.
- As `menu_items` are added, rows manifest in `order_items`. Total pricing and fractional tax distributions (`cgst_total`, `sgst_total`) roll back up into `orders`.

#### Inventory Tracking Protocol
- `inventory_items` represents the **Realtime Stock Matrix**. Negative thresholds automatically flag items based on variables set globally in `settings`.
- `inventory_logs` acts as a write-only immutable ledger. Every time stock is consumed by the Kitchen Display System (KDS) or aggressively marked as Wastage, it triggers a unified transactional query in Node.js that dynamically appends to `logs` whilst structurally recalculating the live float in `items`.
