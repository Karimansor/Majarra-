import {
  deleteDoc,
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { MadarProgress } from '../types/madar';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  buildBlueprintPayload,
  CloudUserProgressDoc,
  computeCategoryCounts,
  mergeLocalAndCloudProgress,
  sanitizeChildName,
  sanitizeCompletedGameIds,
} from './cloudSyncHelpers';

export {
  buildBlueprintPayload,
  computeCategoryCounts,
  mergeLocalAndCloudProgress,
  sanitizeChildName,
  sanitizeCompletedGameIds,
};
export type { CloudUserProgressDoc };

export async function loadCloudUserProgress(
  uid: string
): Promise<Partial<CloudUserProgressDoc> | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    return snap.data() as Partial<CloudUserProgressDoc>;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveCloudUserProgress(
  uid: string,
  progress: MadarProgress,
  existsInCloud: boolean
): Promise<void> {
  const path = `users/${uid}`;
  const payload = buildBlueprintPayload(uid, progress);
  const docRef = doc(db, 'users', uid);

  try {
    if (!existsInCloud) {
      await setDoc(docRef, {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(docRef, {
        childName: payload.childName,
        childAge: payload.childAge,
        childAvatar: payload.childAvatar,
        totalStars: payload.totalStars,
        streakDays: payload.streakDays,
        completedGameIds: payload.completedGameIds,
        categoryCompleted: payload.categoryCompleted,
        soundEnabled: payload.soundEnabled,
        language: payload.language,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(
      error,
      existsInCloud ? OperationType.UPDATE : OperationType.CREATE,
      path
    );
  }
}

export async function deleteCloudUserProgress(uid: string): Promise<void> {
  const path = `users/${uid}`;
  try {
    await deleteDoc(doc(db, 'users', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
