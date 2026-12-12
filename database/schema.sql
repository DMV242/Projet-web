-- ============================================================
-- PROJET WEB EPITA 2A — Assistant Métier Intelligent pour PME
-- Script de création de la base de données (MariaDB >= 11.8)
--
-- Prérequis : MariaDB >= 11.7 / 11.8 (type VECTOR natif).
-- La dimension (ici 768) doit correspondre à EMBED_DIM du .env.
-- ============================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ------------------------------------------------------------
-- 1. Organisations (tenants) — isolation multi-entreprises
--    Les données ne traversent jamais une organisation.
-- ------------------------------------------------------------
CREATE TABLE organizations (
    id                 BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name               VARCHAR(255)    NOT NULL,
    is_active          TINYINT(1)      NOT NULL DEFAULT 1,
    require_two_factor TINYINT(1)      NOT NULL DEFAULT 0,
    credit_balance     INT             NOT NULL DEFAULT 0,
    created_at         TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at         TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP
                                       ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 2. Utilisateurs
--    organization_id est NULL uniquement pour un platform_admin.
--    L'email est unique sur toute la plateforme.
-- ------------------------------------------------------------
CREATE TABLE users (
    id                        BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    organization_id           BIGINT UNSIGNED NULL,
    name                      VARCHAR(255)    NOT NULL,
    email                     VARCHAR(190)    NOT NULL UNIQUE,
    email_verified_at         TIMESTAMP       NULL DEFAULT NULL,
    password                  VARCHAR(255)    NOT NULL,
    remember_token            VARCHAR(100)    NULL DEFAULT NULL,
    role                      ENUM('member','org_admin','platform_admin')
                                              NOT NULL DEFAULT 'member',
    monthly_usage_cap         INT UNSIGNED    NULL DEFAULT NULL,
    is_active                 TINYINT(1)      NOT NULL DEFAULT 1,
    two_factor_secret         TEXT            NULL DEFAULT NULL,
    two_factor_recovery_codes TEXT            NULL DEFAULT NULL,
    two_factor_confirmed_at   TIMESTAMP       NULL DEFAULT NULL,
    created_at                TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at                TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP
                                              ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_users_org (organization_id),
    CONSTRAINT fk_users_org FOREIGN KEY (organization_id)
        REFERENCES organizations (id) ON DELETE RESTRICT,
    CONSTRAINT chk_users_email CHECK (email LIKE '%_@_%._%')
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE password_reset_tokens (
    email      VARCHAR(190) NOT NULL PRIMARY KEY,
    token      VARCHAR(255) NOT NULL,
    created_at TIMESTAMP    NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE personal_access_tokens (
    id             BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    tokenable_type VARCHAR(255)    NOT NULL,
    tokenable_id   BIGINT UNSIGNED NOT NULL,
    name           VARCHAR(255)    NOT NULL,
    token          VARCHAR(64)     NOT NULL UNIQUE,
    abilities      TEXT            NULL DEFAULT NULL,
    last_used_at   TIMESTAMP       NULL DEFAULT NULL,
    expires_at     TIMESTAMP       NULL DEFAULT NULL,
    created_at     TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at     TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP
                                   ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_pat_tokenable (tokenable_type, tokenable_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 3. Invitations & droits fins par membre
-- ------------------------------------------------------------
CREATE TABLE invitations (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    organization_id BIGINT UNSIGNED NOT NULL,
    invited_by      BIGINT UNSIGNED NOT NULL,
    email           VARCHAR(190)    NOT NULL,
    role            ENUM('member','org_admin') NOT NULL DEFAULT 'member',
    token_hash      CHAR(64)        NOT NULL UNIQUE,
    expires_at      TIMESTAMP       NOT NULL,
    accepted_at     TIMESTAMP       NULL DEFAULT NULL,
    created_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP
                                    ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_invit_org_email (organization_id, email),
    CONSTRAINT fk_invit_org FOREIGN KEY (organization_id)
        REFERENCES organizations (id) ON DELETE CASCADE,
    CONSTRAINT fk_invit_user FOREIGN KEY (invited_by)
        REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Droits prévus : documents.read, documents.write, members.read,
-- members.write, billing.read, billing.write, logs.read
CREATE TABLE user_permissions (
    user_id    BIGINT UNSIGNED NOT NULL,
    permission VARCHAR(100)    NOT NULL,
    granted_by BIGINT UNSIGNED NULL DEFAULT NULL,
    created_at TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, permission),
    CONSTRAINT fk_perm_user FOREIGN KEY (user_id)
        REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_perm_granted_by FOREIGN KEY (granted_by)
        REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 4. Documents, tags et partage documentaire
--    Suppression via corbeille (deleted_at / deleted_by).
-- ------------------------------------------------------------
CREATE TABLE documents (
    id                BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    organization_id   BIGINT UNSIGNED NOT NULL,
    user_id           BIGINT UNSIGNED NOT NULL,
    title             VARCHAR(200)    NOT NULL,
    description       TEXT            NULL DEFAULT NULL,
    original_filename VARCHAR(255)    NOT NULL,
    mime_type         VARCHAR(100)    NOT NULL,
    file_size         BIGINT UNSIGNED NOT NULL,
    storage_path      VARCHAR(255)    NOT NULL UNIQUE,
    checksum_sha256   CHAR(64)        NOT NULL,
    status            ENUM('processing','ready','error') NOT NULL DEFAULT 'processing',
    ocr_used          TINYINT(1)      NOT NULL DEFAULT 0,
    created_at        TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at        TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP
                                      ON UPDATE CURRENT_TIMESTAMP,
    deleted_at        TIMESTAMP       NULL DEFAULT NULL,
    deleted_by        BIGINT UNSIGNED NULL DEFAULT NULL,
    INDEX idx_documents_org_deleted (organization_id, deleted_at),
    INDEX idx_documents_owner_deleted (user_id, deleted_at),
    CONSTRAINT fk_doc_org FOREIGN KEY (organization_id)
        REFERENCES organizations (id) ON DELETE RESTRICT,
    CONSTRAINT fk_doc_owner FOREIGN KEY (user_id)
        REFERENCES users (id) ON DELETE RESTRICT,
    CONSTRAINT fk_doc_deleted_by FOREIGN KEY (deleted_by)
        REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE document_metadata (
    id          BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    document_id BIGINT UNSIGNED NOT NULL,
    meta_key    VARCHAR(80)     NOT NULL,
    meta_value  TEXT            NOT NULL,
    INDEX idx_docmeta_doc (document_id),
    CONSTRAINT fk_docmeta_doc FOREIGN KEY (document_id)
        REFERENCES documents (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE tags (
    id         BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id    BIGINT UNSIGNED NOT NULL,
    name       VARCHAR(60)     NOT NULL,
    created_at TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_tags_user_name (user_id, name),
    CONSTRAINT fk_tags_user FOREIGN KEY (user_id)
        REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE document_tags (
    document_id BIGINT UNSIGNED NOT NULL,
    tag_id      BIGINT UNSIGNED NOT NULL,
    PRIMARY KEY (document_id, tag_id),
    CONSTRAINT fk_doctags_doc FOREIGN KEY (document_id)
        REFERENCES documents (id) ON DELETE CASCADE,
    CONSTRAINT fk_doctags_tag FOREIGN KEY (tag_id)
        REFERENCES tags (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Le bénéficiaire doit appartenir à la même organization (vérifié côté app)
CREATE TABLE document_shares (
    document_id BIGINT UNSIGNED NOT NULL,
    user_id     BIGINT UNSIGNED NOT NULL,
    permission  ENUM('read','write') NOT NULL DEFAULT 'read',
    granted_by  BIGINT UNSIGNED NOT NULL,
    created_at  TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (document_id, user_id),
    CONSTRAINT fk_shares_doc FOREIGN KEY (document_id)
        REFERENCES documents (id) ON DELETE CASCADE,
    CONSTRAINT fk_shares_user FOREIGN KEY (user_id)
        REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_shares_granted_by FOREIGN KEY (granted_by)
        REFERENCES users (id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 5. RAG — chunks et embeddings vectoriels
--    organization_id et user_id dénormalisés pour filtrer sans JOIN.
--    Adapter VECTOR(768) à EMBED_DIM.
-- ------------------------------------------------------------
CREATE TABLE document_chunks (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    document_id     BIGINT UNSIGNED NOT NULL,
    organization_id BIGINT UNSIGNED NOT NULL,
    user_id         BIGINT UNSIGNED NOT NULL,
    chunk_index     INT UNSIGNED    NOT NULL,
    content         TEXT            NOT NULL,
    token_count     INT UNSIGNED    NULL DEFAULT NULL,
    embedding       VECTOR(768)     NOT NULL,
    created_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_chunks_doc (document_id),
    INDEX idx_chunks_org_user (organization_id, user_id),
    VECTOR INDEX idx_chunks_embedding (embedding),
    FULLTEXT INDEX idx_chunks_content (content),
    CONSTRAINT fk_chunks_doc FOREIGN KEY (document_id)
        REFERENCES documents (id) ON DELETE CASCADE,
    CONSTRAINT fk_chunks_org FOREIGN KEY (organization_id)
        REFERENCES organizations (id) ON DELETE CASCADE,
    CONSTRAINT fk_chunks_user FOREIGN KEY (user_id)
        REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 6. Conversations, historique IA et sources
-- ------------------------------------------------------------
CREATE TABLE conversations (
    id         BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id    BIGINT UNSIGNED NOT NULL,
    title      VARCHAR(200)    NOT NULL DEFAULT 'Nouvelle conversation',
    created_at TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_conv_user_date (user_id, created_at),
    CONSTRAINT fk_conv_user FOREIGN KEY (user_id)
        REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE messages (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    conversation_id BIGINT UNSIGNED NOT NULL,
    role            ENUM('user','assistant') NOT NULL,
    content         TEXT            NOT NULL,
    created_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_messages_conv_date (conversation_id, created_at),
    CONSTRAINT fk_messages_conv FOREIGN KEY (conversation_id)
        REFERENCES conversations (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE ai_requests (
    id                  BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    organization_id     BIGINT UNSIGNED NOT NULL,
    user_id             BIGINT UNSIGNED NOT NULL,
    conversation_id     BIGINT UNSIGNED NULL DEFAULT NULL,
    question_message_id BIGINT UNSIGNED NULL DEFAULT NULL,
    answer_message_id   BIGINT UNSIGNED NULL DEFAULT NULL,
    llm_provider        VARCHAR(50)     NOT NULL,
    llm_model           VARCHAR(100)    NOT NULL,
    embed_model         VARCHAR(100)    NULL DEFAULT NULL,
    top_k_used          SMALLINT UNSIGNED NOT NULL DEFAULT 5,
    status              ENUM('success','quota_exceeded','timeout',
                             'provider_unavailable','network_error',
                             'invalid_response') NOT NULL,
    prompt_tokens       INT UNSIGNED    NOT NULL DEFAULT 0,
    completion_tokens   INT UNSIGNED    NOT NULL DEFAULT 0,
    total_tokens        INT UNSIGNED    NOT NULL DEFAULT 0,
    cost_cents          INT UNSIGNED    NOT NULL DEFAULT 0,
    latency_ms          INT UNSIGNED    NULL DEFAULT NULL,
    created_at          TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_aireq_org_date (organization_id, created_at),
    INDEX idx_aireq_user_date (user_id, created_at),
    INDEX idx_aireq_status_date (status, created_at),
    CONSTRAINT fk_aireq_org FOREIGN KEY (organization_id)
        REFERENCES organizations (id) ON DELETE RESTRICT,
    CONSTRAINT fk_aireq_user FOREIGN KEY (user_id)
        REFERENCES users (id) ON DELETE RESTRICT,
    CONSTRAINT fk_aireq_conv FOREIGN KEY (conversation_id)
        REFERENCES conversations (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE ai_request_sources (
    id            BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    ai_request_id BIGINT UNSIGNED   NOT NULL,
    chunk_id      BIGINT UNSIGNED   NOT NULL,
    `rank`        SMALLINT UNSIGNED NOT NULL,
    score         DECIMAL(10,6)     NOT NULL,
    created_at    TIMESTAMP         NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_srcs_request (ai_request_id),
    INDEX idx_srcs_chunk (chunk_id),
    CONSTRAINT fk_srcs_req FOREIGN KEY (ai_request_id)
        REFERENCES ai_requests (id) ON DELETE CASCADE,
    CONSTRAINT fk_srcs_chunk FOREIGN KEY (chunk_id)
        REFERENCES document_chunks (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 7. Crédits, abonnements, achats, factures et tarification IA
-- ------------------------------------------------------------
CREATE TABLE credit_packs (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name            VARCHAR(100)    NOT NULL,
    credits         INT UNSIGNED    NOT NULL,
    price_cents     INT UNSIGNED    NOT NULL,
    currency        CHAR(3)         NOT NULL DEFAULT 'EUR',
    stripe_price_id VARCHAR(100)    NULL DEFAULT NULL,
    is_active       TINYINT(1)      NOT NULL DEFAULT 1,
    created_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE subscription_plans (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name            VARCHAR(100)    NOT NULL,
    monthly_credits INT UNSIGNED    NOT NULL,
    price_cents     INT UNSIGNED    NOT NULL,
    currency        CHAR(3)         NOT NULL DEFAULT 'EUR',
    stripe_price_id VARCHAR(100)    NULL DEFAULT NULL,
    is_active       TINYINT(1)      NOT NULL DEFAULT 1,
    created_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE subscriptions (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    organization_id BIGINT UNSIGNED NOT NULL,
    user_id         BIGINT UNSIGNED NOT NULL,
    plan_id         BIGINT UNSIGNED NOT NULL,
    starts_at       TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    ends_at         TIMESTAMP       NULL DEFAULT NULL,
    status          ENUM('active','cancelled','expired') NOT NULL DEFAULT 'active',
    created_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_subs_org_status (organization_id, status),
    CONSTRAINT fk_subs_org FOREIGN KEY (organization_id)
        REFERENCES organizations (id) ON DELETE CASCADE,
    CONSTRAINT fk_subs_user FOREIGN KEY (user_id)
        REFERENCES users (id) ON DELETE RESTRICT,
    CONSTRAINT fk_subs_plan FOREIGN KEY (plan_id)
        REFERENCES subscription_plans (id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE purchases (
    id                   BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    organization_id      BIGINT UNSIGNED NOT NULL,
    user_id              BIGINT UNSIGNED NOT NULL,
    kind                 ENUM('credit_pack','subscription') NOT NULL,
    credit_pack_id       BIGINT UNSIGNED NULL DEFAULT NULL,
    subscription_plan_id BIGINT UNSIGNED NULL DEFAULT NULL,
    amount_cents         INT UNSIGNED    NOT NULL,
    currency             CHAR(3)         NOT NULL DEFAULT 'EUR',
    status               ENUM('pending','paid','failed','refunded')
                                         NOT NULL DEFAULT 'pending',
    payment_reference    VARCHAR(100)    NULL DEFAULT NULL,
    created_at           TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_purch_org_date (organization_id, created_at),
    INDEX idx_purch_user_date (user_id, created_at),
    CONSTRAINT fk_purch_org FOREIGN KEY (organization_id)
        REFERENCES organizations (id) ON DELETE RESTRICT,
    CONSTRAINT fk_purch_user FOREIGN KEY (user_id)
        REFERENCES users (id) ON DELETE RESTRICT,
    CONSTRAINT fk_purch_pack FOREIGN KEY (credit_pack_id)
        REFERENCES credit_packs (id) ON DELETE RESTRICT,
    CONSTRAINT fk_purch_plan FOREIGN KEY (subscription_plan_id)
        REFERENCES subscription_plans (id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE invoices (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    organization_id BIGINT UNSIGNED NOT NULL,
    purchase_id     BIGINT UNSIGNED NOT NULL UNIQUE,
    number          VARCHAR(30)     NOT NULL UNIQUE,
    pdf_path        VARCHAR(255)    NOT NULL,
    xml_path        VARCHAR(255)    NOT NULL,
    issued_at       TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_inv_org_date (organization_id, issued_at),
    CONSTRAINT fk_inv_org FOREIGN KEY (organization_id)
        REFERENCES organizations (id) ON DELETE RESTRICT,
    CONSTRAINT fk_inv_purchase FOREIGN KEY (purchase_id)
        REFERENCES purchases (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE credit_transactions (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    organization_id BIGINT UNSIGNED NOT NULL,
    user_id         BIGINT UNSIGNED NOT NULL,
    delta           INT             NOT NULL,
    reason          ENUM('purchase','ai_request','subscription_grant',
                         'admin_adjustment','refund') NOT NULL,
    reference_id    BIGINT UNSIGNED NULL DEFAULT NULL,
    balance_after   INT             NOT NULL,
    created_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_ct_org_date (organization_id, created_at),
    INDEX idx_ct_user_date (user_id, created_at),
    CONSTRAINT fk_ct_org FOREIGN KEY (organization_id)
        REFERENCES organizations (id) ON DELETE CASCADE,
    CONSTRAINT fk_ct_user FOREIGN KEY (user_id)
        REFERENCES users (id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE model_pricing (
    id                    BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    provider              VARCHAR(50)     NOT NULL,
    model                 VARCHAR(100)    NOT NULL,
    input_price_per_mtok  DECIMAL(10,6)   NOT NULL,
    output_price_per_mtok DECIMAL(10,6)   NOT NULL,
    currency              CHAR(3)         NOT NULL DEFAULT 'EUR',
    valid_from            TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    valid_until           TIMESTAMP       NULL DEFAULT NULL,
    UNIQUE KEY uq_pricing (provider, model, valid_from)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 8. Journal d'activité (rétention 1 an)
--    Ne contient jamais mot de passe, token, contenu ou question IA.
-- ------------------------------------------------------------
CREATE TABLE activity_logs (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    organization_id BIGINT UNSIGNED NULL DEFAULT NULL,
    user_id         BIGINT UNSIGNED NULL DEFAULT NULL,
    action          VARCHAR(100)    NOT NULL,
    subject_type    VARCHAR(100)    NULL DEFAULT NULL,
    subject_id      BIGINT UNSIGNED NULL DEFAULT NULL,
    ip_address      VARBINARY(16)   NULL DEFAULT NULL,
    user_agent      VARCHAR(255)    NULL DEFAULT NULL,
    details         JSON            NULL DEFAULT NULL,
    created_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_activity_org_date (organization_id, created_at),
    INDEX idx_activity_user_date (user_id, created_at),
    INDEX idx_activity_action_date (action, created_at),
    CONSTRAINT fk_activity_org FOREIGN KEY (organization_id)
        REFERENCES organizations (id) ON DELETE SET NULL,
    CONSTRAINT fk_activity_user FOREIGN KEY (user_id)
        REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Purge (> 1 an) : à planifier côté applicatif ou via EVENT MariaDB
-- si event_scheduler = ON et privilège EVENT accordé :
-- CREATE EVENT IF NOT EXISTS ev_purge_activity_logs
--     ON SCHEDULE EVERY 1 DAY
--     DO DELETE FROM activity_logs
--        WHERE created_at < NOW() - INTERVAL 1 YEAR;

-- ------------------------------------------------------------
-- 9. Notifications, signature électronique & paramètres globaux
-- ------------------------------------------------------------
CREATE TABLE notifications (
    id         BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id    BIGINT UNSIGNED NOT NULL,
    type       VARCHAR(50)     NOT NULL,
    payload    JSON            NULL DEFAULT NULL,
    read_at    TIMESTAMP       NULL DEFAULT NULL,
    created_at TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_notif_user_read (user_id, read_at),
    CONSTRAINT fk_notif_user FOREIGN KEY (user_id)
        REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE signature_requests (
    id           BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    document_id  BIGINT UNSIGNED NOT NULL,
    signer_email VARCHAR(190)    NOT NULL,
    status       ENUM('pending','signed','declined','expired')
                                 NOT NULL DEFAULT 'pending',
    signed_at    TIMESTAMP       NULL DEFAULT NULL,
    signer_ip    VARBINARY(16)   NULL DEFAULT NULL,
    created_at   TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_sig_doc (document_id),
    CONSTRAINT fk_sig_doc FOREIGN KEY (document_id)
        REFERENCES documents (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE settings (
    setting_key   VARCHAR(100) NOT NULL PRIMARY KEY,
    setting_value TEXT         NOT NULL,
    updated_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
                               ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- DONNÉES DE BASE
-- ============================================================
INSERT INTO settings (setting_key, setting_value) VALUES
    ('rag_top_k',               '5'),
    ('embed_dim',               '768'),
    ('chunk_size',              '500'),
    ('chunk_overlap',           '50'),
    ('credit_cost_per_request', '1'),
    ('llm_provider',            'ollama'),
    ('embed_provider',          'ollama');

INSERT INTO credit_packs (name, credits, price_cents) VALUES
    ('Pack 100 crédits',  100,  499),
    ('Pack 500 crédits',  500, 1999),
    ('Pack 2000 crédits', 2000, 6999);

INSERT INTO subscription_plans (name, monthly_credits, price_cents) VALUES
    ('Essentiel',  300,   999),
    ('Pro',       1500,  2999),
    ('Illimité',  99999, 9999);

SET FOREIGN_KEY_CHECKS = 1;
