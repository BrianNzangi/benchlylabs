import {useEffect, useRef, useState} from 'react';

const databaseName = 'benchly-tools';
const storeName = 'tool-state';
const databaseVersion = 1;

type StoredToolState<T> = {
    data: T;
    expiresAt: number;
};

function openDatabase(): Promise<IDBDatabase | null> {
    if (typeof indexedDB === 'undefined') {
        return Promise.resolve(null);
    }

    return new Promise(resolve => {
        const request = indexedDB.open(databaseName, databaseVersion);

        request.onupgradeneeded = () => {
            const database = request.result;
            if (!database.objectStoreNames.contains(storeName)) {
                database.createObjectStore(storeName);
            }
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => resolve(null);
    });
}

async function readRecord<T>(key: string): Promise<StoredToolState<T> | null> {
    const database = await openDatabase();
    if (!database) {
        return null;
    }

    return new Promise(resolve => {
        const request = database.transaction(storeName, 'readonly').objectStore(storeName).get(key);
        request.onsuccess = () => resolve((request.result as StoredToolState<T> | undefined) ?? null);
        request.onerror = () => resolve(null);
    });
}

async function writeRecord<T>(key: string, value: StoredToolState<T>): Promise<void> {
    const database = await openDatabase();
    if (!database) {
        return;
    }

    await new Promise<void>(resolve => {
        const transaction = database.transaction(storeName, 'readwrite');
        transaction.objectStore(storeName).put(value, key);
        transaction.oncomplete = () => resolve();
        transaction.onerror = () => resolve();
        transaction.onabort = () => resolve();
    });
}

async function removeRecord(key: string): Promise<void> {
    const database = await openDatabase();
    if (!database) {
        return;
    }

    await new Promise<void>(resolve => {
        const transaction = database.transaction(storeName, 'readwrite');
        transaction.objectStore(storeName).delete(key);
        transaction.oncomplete = () => resolve();
        transaction.onerror = () => resolve();
        transaction.onabort = () => resolve();
    });
}

type InertiaBag<T> = {
    data: T;
    setData: (key: any, value?: any) => void;
};

export function useSingleFileToolPersistence<P extends {operation: string; capability: string}, I extends {expiresAt?: string | null} | null, R extends {expiresAt?: string | null} | null>({
    storageKey,
    ttlMinutes,
    upload,
    process,
    inspection,
    setInspection,
    result,
    setResult,
    setProgressOpen,
    sourceFormat,
    setSourceFormat,
    sanitizeProcess,
}: {
    storageKey: string;
    ttlMinutes: number;
    upload: InertiaBag<{file: File | null}>;
    process: InertiaBag<P>;
    inspection: I;
    setInspection: (value: I) => void;
    result: R;
    setResult: (value: R) => void;
    setProgressOpen: (value: boolean) => void;
    sourceFormat: string | null;
    setSourceFormat: (value: string | null) => void;
    sanitizeProcess?: (data: P) => P;
}): void {
    const prepare = (data: P): P => sanitizeProcess ? sanitizeProcess(data) : data;

    useToolPersistence<{file: File | null; process: P; inspection: I; result: R; sourceFormat: string | null}>({
        storageKey,
        ttlMinutes,
        expiresAt: inspection?.expiresAt ?? result?.expiresAt ?? null,
        snapshot: upload.data.file || inspection || result
            ? {file: upload.data.file, process: prepare(process.data), inspection, result, sourceFormat}
            : null,
        restore: snapshot => {
            upload.setData('file', snapshot.file);
            process.setData(prepare(snapshot.process));
            setInspection(snapshot.inspection);
            setResult(snapshot.result);
            setSourceFormat(snapshot.sourceFormat);
            setProgressOpen(Boolean(snapshot.result));
        },
    });
}

export function useToolPersistence<T>({
    storageKey,
    snapshot,
    expiresAt,
    ttlMinutes,
    restore,
}: {
    storageKey: string;
    snapshot: T | null;
    expiresAt?: string | null;
    ttlMinutes: number;
    restore: (snapshot: T) => void;
}): boolean {
    const [ready, setReady] = useState(false);
    const snapshotRef = useRef(snapshot);
    const expiresAtRef = useRef(expiresAt);
    const restoreRef = useRef(restore);
    const ttlRef = useRef(ttlMinutes);
    snapshotRef.current = snapshot;
    expiresAtRef.current = expiresAt;
    restoreRef.current = restore;
    ttlRef.current = ttlMinutes;

    useEffect(() => {
        let cancelled = false;

        void (async () => {
            try {
                const record = await readRecord<T>(storageKey);
                if (!cancelled && record) {
                    if (record.expiresAt > Date.now()) {
                        restoreRef.current(record.data);
                    } else {
                        await removeRecord(storageKey);
                    }
                }
            } finally {
                if (!cancelled) {
                    setReady(true);
                }
            }
        })();

        return () => {
            cancelled = true;
        };
    }, [storageKey]);

    useEffect(() => {
        if (!ready) {
            return;
        }

        const value = snapshotRef.current;
        if (value == null) {
            void removeRecord(storageKey);

            return;
        }

        const timer = window.setTimeout(() => {
            const serverExpiry = expiresAtRef.current ? Date.parse(expiresAtRef.current) : Number.NaN;
            const expiresAtTimestamp = Number.isFinite(serverExpiry) ? serverExpiry : Date.now() + ttlRef.current * 60_000;

            if (expiresAtTimestamp <= Date.now()) {
                void removeRecord(storageKey);

                return;
            }

            void writeRecord(storageKey, {data: value, expiresAt: expiresAtTimestamp});
        }, 150);

        return () => window.clearTimeout(timer);
    });

    return ready;
}
