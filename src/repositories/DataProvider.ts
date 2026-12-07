import { envConfig } from '../config/env';
import type { DataRepositoryContainer } from './interfaces';
import { LocalDataRepositoryContainer } from './local/LocalRepositories';
import { SupabaseDataRepositoryContainer } from './remote/SupabaseRepositories';

let activeContainer: DataRepositoryContainer | null = null;

export function getDataProvider(): DataRepositoryContainer {
  if (!activeContainer) {
    activeContainer =
      envConfig.dataProvider === 'supabase'
        ? new SupabaseDataRepositoryContainer()
        : new LocalDataRepositoryContainer();
  }
  return activeContainer;
}
