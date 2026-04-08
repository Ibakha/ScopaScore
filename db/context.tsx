import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';
import * as SplashScreen from 'expo-splash-screen';
import { initDatabase } from './database';

SplashScreen.preventAutoHideAsync();

const DatabaseContext = createContext<SQLiteDatabase | null>(null);

export function DatabaseProvider({ children }: { children: ReactNode }) {
  const [db, setDb] = useState<SQLiteDatabase | null>(null);

  useEffect(() => {
    openDatabaseAsync('scopa.db')
      .then((database) => initDatabase(database).then(() => database))
      .then((database) => {
        setDb(database);
        SplashScreen.hideAsync();
      })
      .catch((e) => {
        console.error('DB init failed:', e);
        SplashScreen.hideAsync();
      });
  }, []);

  if (!db) return null;

  return <DatabaseContext.Provider value={db}>{children}</DatabaseContext.Provider>;
}

export function useDatabase(): SQLiteDatabase {
  const db = useContext(DatabaseContext);
  if (!db) throw new Error('useDatabase called outside DatabaseProvider');
  return db;
}
