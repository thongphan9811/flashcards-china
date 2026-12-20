import { isAppData, isRecord, isTime } from "./backupData";
import { localDate } from "./localDate";
import type { Result } from "./result";
import type { Store } from "./store";
import type { AppData, LocalDate } from "./types";
import { upgradeCard } from "./upgradeCard";

const APP = "flashcards";
/** 2 replaced Hán Việt with word types; files of version 1 are still read. */
const VERSION = 2;

export type BackupError = "not-a-backup" | "newer-version";

export interface BackupSummary {
  exportedOn: LocalDate;
  deckCount: number;
  cardCount: number;
}

interface Backup {
  exportedAt: string;
  data: AppData;
}

function parse(contents: string): Result<Backup, BackupError> {
  const rejected = { ok: false, error: "not-a-backup" } as const;
  let file: unknown;
  try {
    file = JSON.parse(contents);
  } catch {
    return rejected;
  }
  if (!isRecord(file) || file.app !== APP) return rejected;
  // A later format may keep its data differently, so this comes before reading it.
  if (typeof file.version === "number" && file.version > VERSION) return { ok: false, error: "newer-version" };
  if ((file.version !== 1 && file.version !== VERSION) || !isTime(file.exportedAt) || !isAppData(file.data)) return rejected;
  const data = { ...file.data, cards: file.data.cards.map(upgradeCard) };
  return { ok: true, value: { exportedAt: file.exportedAt as string, data } };
}

export function backupOperations(store: Store) {
  return {
    exportBackup(): { name: string; contents: string } {
      const now = store.clock.now();
      return {
        name: `the-tu-tieng-trung-${localDate(now)}.json`,
        contents: JSON.stringify({ app: APP, version: VERSION, exportedAt: now.toISOString(), data: store.read() }),
      };
    },

    /** What the file holds, for the learner to confirm. Changes nothing. */
    checkBackup(contents: string): Result<BackupSummary, BackupError> {
      const backup = parse(contents);
      if (!backup.ok) return backup;
      const { exportedAt, data } = backup.value;
      return {
        ok: true,
        value: {
          exportedOn: localDate(new Date(exportedAt)),
          deckCount: data.decks.length,
          cardCount: data.cards.length,
        },
      };
    },

    /** Replaces all data with the file's; nothing changes unless the whole file is valid. */
    importBackup(contents: string): Result<null, BackupError> {
      const backup = parse(contents);
      if (!backup.ok) return backup;
      store.write(() => backup.value.data);
      return { ok: true, value: null };
    },
  };
}
