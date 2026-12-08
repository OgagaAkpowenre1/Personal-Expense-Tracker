import type { Transaction } from './types';

let tokenClient: any;
let accessToken: string | null = null;

export function initGoogleAuth(onTokenReceived: (token: string | null) => void) {
  // @ts-ignore (google is mounted on window by the script)
  tokenClient = google.accounts.oauth2.initTokenClient({
    client_id: '778969582291-4sbas5ka3e2uh8i6b784mustdvg9dqv2.apps.googleusercontent.com',
    scope: 'https://www.googleapis.com/auth/drive.appdata',
    callback: (response: any) => {
      if (response.access_token) {
        accessToken = response.access_token;
        onTokenReceived(accessToken);
      }
    },
  });
}

export function requestDriveLogin() {
  tokenClient?.requestAccessToken();
}

export async function createDriveFile(token: string, data: Transaction[]) {
  const metadata = {
    name: 'transactions.json',
    parents: ['appDataFolder'],
    mimeType: 'application/json',
  };

  const form = new FormData();
  form.append(
    'metadata',
    new Blob([JSON.stringify(metadata)], { type: 'application/json' })
  );
  form.append(
    'file',
    new Blob([JSON.stringify(data)], { type: 'application/json' })
  );

  const res = await fetch(
    'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart',
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: form,
    }
  );

  const created = await res.json();
  return created.id as string;
}


import { transactions } from './transactions';

// export async function performFullSync(token: string) {
//   // 1. Check if transactions.json exists on Drive
//   const fileId = await findDriveFile(token);

//   let remoteData: Transaction[] = [];

//   if (fileId) {
//     // 2a. If it exists, download it
//     remoteData = await downloadDriveData(fileId, token);
//   }

//   // 3. Merge local transactions with remote transactions
//   const merged = mergeTransactions(transactions.value, remoteData);

//   // 4. Update local storage & signals immediately
//   transactions.value = merged;
//   localStorage.setItem('expense_tracker_transactions', JSON.stringify(merged));

//   // 5. Push the merged data back up to Drive
//   if (fileId) {
//     await updateDriveData(fileId, token, merged);
//   } else {
//     await createDriveFile(token, merged);
//   }

//   return merged.length;
// }


async function findDriveFile(token: string) {
  const query = encodeURIComponent("name = 'transactions.json' and trashed = false");
  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files?spaces=appDataFolder&q=${query}`,
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  const data = await res.json();
  return data.files?.[0]?.id || null; // Returns existing fileId or null
}

export async function downloadDriveData(fileId: string, token: string) {
  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`,
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  return await res.json(); // Returns Transaction[]
}

export async function updateDriveData(fileId: string, token: string, data: any) {
  await fetch(
    `https://www.googleapis.com/upload/drive/v3/files/${fileId}?uploadType=media`,
    {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    }
  );
}

// src/store/googleDrive.ts (or wherever your drive functions live)

export interface SyncStats {
  total: number;
  newFromRemote: number;
  updatedFromRemote: number;
}

export function mergeTransactionsWithStats(
  local: Transaction[],
  remote: Transaction[]
): { merged: Transaction[]; stats: SyncStats } {
  const map = new Map<string, Transaction>();
  let newFromRemote = 0;
  let updatedFromRemote = 0;

  // 1. Seed with local transactions
  for (const item of local) {
    map.set(item.id, item);
  }

  // 2. Reconcile remote records
  for (const remoteItem of remote) {
    const localItem = map.get(remoteItem.id);

    if (!localItem) {
      // Exists in Drive but not locally -> imported
      map.set(remoteItem.id, remoteItem);
      newFromRemote++;
    } else if (remoteItem.updatedAt > localItem.updatedAt) {
      // Exists in both, but Drive has a newer edit/delete -> update local
      map.set(remoteItem.id, remoteItem);
      updatedFromRemote++;
    }
  }

  const merged = Array.from(map.values()).sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  return {
    merged,
    stats: {
      total: merged.length,
      newFromRemote,
      updatedFromRemote,
    },
  };
}

export async function performFullSync(token: string): Promise<SyncStats> {
  const fileId = await findDriveFile(token);
  let remoteData: Transaction[] = [];

  if (fileId) {
    remoteData = await downloadDriveData(fileId, token);
  }

  const { merged, stats } = mergeTransactionsWithStats(transactions.value, remoteData);

  // Update local storage and signals
  transactions.value = merged;
  localStorage.setItem('expense_tracker_transactions', JSON.stringify(merged));
  localStorage.setItem('last_drive_sync', new Date().toISOString());

  // Upload back to Drive
  if (fileId) {
    await updateDriveData(fileId, token, merged);
  } else {
    await createDriveFile(token, merged);
  }

  return stats;
}


// src/store/storage.ts

export function mergeTransactions(
  local: Transaction[],
  remote: Transaction[]
): Transaction[] {
  return mergeTransactionsWithStats(local, remote).merged;
}
