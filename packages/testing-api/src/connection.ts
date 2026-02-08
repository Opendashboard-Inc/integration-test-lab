import sqlite3 from 'sqlite3';
import path from 'path';
import fs from 'fs';
import {IntegrationCredentials} from '@opendashboard-inc/integration-core-api';
import {IntegrationStoreScope} from "@opendashboard-inc/integration-core";
import crypto from 'crypto';

// Create db file in .data folder
const DB_PATH = path.resolve(process.cwd(), '.data', 'connections.db');

// Ensure .data folder exists
fs.mkdirSync(path.dirname(DB_PATH), {recursive: true});

const db = new sqlite3.Database(DB_PATH, (err) => {
    if (err) {
        console.error('Error opening database:', err);
    } else {
        db.run(`
      CREATE TABLE IF NOT EXISTS connections (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        identity TEXT NOT NULL,
        name TEXT NOT NULL,
        integration TEXT NOT NULL,
        credentials TEXT NOT NULL,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `, (err) => {
            if (err) {
                console.error('Error creating table:', err);
            }
        });

        db.run(`
            CREATE TABLE IF NOT EXISTS store (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              integration TEXT NOT NULL,
              scope TEXT NOT NULL,
              key TEXT NOT NULL,
              value TEXT NOT NULL,
              updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
              UNIQUE(scope, key)
            )
        `, (err) => {
            if (err) console.error('Error creating store table:', err);
        });

        db.run(`
          CREATE TABLE IF NOT EXISTS trigger_state (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            integration TEXT NOT NULL,
            trigger TEXT NOT NULL,
            connectionId TEXT,
            propsHash TEXT NOT NULL,
            enabled INTEGER DEFAULT 0,
            metadata TEXT DEFAULT '{}',
            updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            UNIQUE (integration, trigger, connectionId, propsHash)
          )
        `, (err) => {
            if (err) console.error('Error creating trigger_state table:', err);
        });
    }
});

export async function saveConnection({integration, credentials, name, id, identity = ''}: IntegrationCredentials): Promise<void> {
    return new Promise((resolve, reject) => {
        const query = id
                      ? `
        INSERT INTO connections (id, integration, name, credentials, identity)
        VALUES (?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
          integration = excluded.integration,
          name = excluded.name,
          credentials = excluded.credentials,
          identity = excluded.identity
      `
                      : `
        INSERT INTO connections (integration, name, credentials, identity)
        VALUES (?, ?, ?, ?)
      `;

        const params = id
                       ? [id, integration, name, JSON.stringify(credentials), identity]
                       : [integration, name, JSON.stringify(credentials), identity];

        db.run(query, params, (err) => {
            if (err) reject(err);
            else resolve();
        });
    });
}

export async function getConnection(integration: string, id: string): Promise<IntegrationCredentials | null> {
    return new Promise((resolve, reject) => {
        db.get(
            `
      SELECT id, name, credentials FROM connections
      WHERE integration = ? AND id = ?
      LIMIT 1
    `,
            [integration, id],
            (err, row: any) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(
                        row
                        ? {
                                id: row.id?.toString(),
                                name: row.name,
                                integration,
                                credentials: JSON.parse(row.credentials),
                            }
                        : null
                    );
                }
            }
        );
    });
}

export async function getConnections(integration: string): Promise<IntegrationCredentials[]> {
    return new Promise((resolve, reject) => {
        db.all(
            `SELECT id, name, credentials FROM connections WHERE integration = ? ORDER BY createdAt DESC`,
            [integration],
            (err, rows) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(
                        rows.map((row: any) => ({
                            id: row.id?.toString(),
                            name: row.name,
                            integration,
                            credentials: JSON.parse(row.credentials),
                        }))
                    );
                }
            }
        );
    });
}

export async function deleteConnection(integration: string, id: string): Promise<void> {
    return new Promise((resolve, reject) => {
        db.run(
            `
      DELETE FROM connections
      WHERE integration = ? AND id = ?
    `,
            [integration, id],
            (err) => {
                if (err) {
                    reject(err);
                } else {
                    resolve();
                }
            }
        );
    });
}

export async function saveInStore({integration, scope, key, value}: { scope: IntegrationStoreScope; integration: string; key: string; value: any }): Promise<void> {
    return new Promise((resolve, reject) => {
        const valueStr = JSON.stringify(value);
        db.run(
            `
                INSERT INTO store (integration, scope, key, value)
                VALUES (?, ?, ?, ?)
                ON CONFLICT(scope, key) DO UPDATE SET
                  integration = excluded.integration,
                  value = excluded.value,
                  updatedAt = CURRENT_TIMESTAMP
            `,
            [integration, scope, key, valueStr],
            (err) => {
                if (err) reject(err);
                else resolve();
            }
        );
    });
}

export async function getInStore<T>({integration, scope, key}: { scope: IntegrationStoreScope; integration: string; key: string }): Promise<T | null> {
    return new Promise((resolve, reject) => {
        db.get(
            `SELECT value FROM store WHERE integration = ? AND scope = ? AND key = ?`,
            [integration, scope, key],
            (err, row: any) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(row ? JSON.parse(row.value) : null);
                }
            }
        );
    });
}

export async function deleteInStore({integration, scope, key}: { scope: IntegrationStoreScope; integration: string; key?: string }): Promise<void> {
    return new Promise((resolve, reject) => {
        const query = key
                      ? `DELETE FROM store WHERE integration = ? AND scope = ? AND key = ?`
                      : `DELETE FROM store WHERE integration = ? AND scope = ?`;
        const params = key ? [integration, scope, key] : [integration, scope];

        db.run(query, params, (err) => {
            if (err) reject(err);
            else resolve();
        });
    });
}

function hashProps(props: Record<string, any>) {
    return crypto.createHash('md5').update(JSON.stringify(props)).digest('hex');
}


export interface TriggerStateChangeParams {
    integration: string;
    trigger: string;
    connectionId?: string;
    propsValue?: Record<string, any>;
    metadata?: Record<string, any>;
    enabled?: boolean;
}

export interface TriggerState {
    enabled: boolean;
    metadata: Record<string, any>;
}

export async function setTriggerState({integration, trigger, connectionId, propsValue, enabled, metadata = {}}: TriggerStateChangeParams): Promise<void> {
    const propsHash = hashProps(propsValue || {});
    return new Promise((resolve, reject) => {
        db.run(`
            INSERT INTO trigger_state (integration, trigger, connectionId, propsHash, enabled, metadata, updatedAt)
            VALUES (?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
            ON CONFLICT(integration, trigger, connectionId, propsHash)
            DO UPDATE SET enabled = excluded.enabled, metadata = excluded.metadata, updatedAt = CURRENT_TIMESTAMP
        `, [integration, trigger, connectionId, propsHash, enabled ? 1 : 0, JSON.stringify(metadata)], (err) => {
            if (err) reject(err);
            else resolve();
        });
    });
}

export async function getTriggerState({integration, trigger, connectionId, propsValue}: TriggerStateChangeParams): Promise<TriggerState | null> {
    const propsHash = hashProps(propsValue || {});
    return new Promise((resolve, reject) => {
        db.get(`
            SELECT enabled, metadata FROM trigger_state
            WHERE integration = ? AND trigger = ? AND connectionId IS ? AND propsHash = ?
        `, [integration, trigger, connectionId || null, propsHash], (err, row: any) => {
            if (err) reject(err);
            else if (!row) resolve(null);
            else resolve({
                    enabled: row.enabled === 1,
                    metadata: JSON.parse(row.metadata || '{}')
                });
        });
    });
}
